import ServerNode from './ServerNode.js';
import LoadBalancer from './LoadBalancer.js';

export default class Engine {
  constructor(io) {
    this.io = io;
    this.servers = [];
    this.loadBalancer = new LoadBalancer(this.servers);
    this.isRunning = false;
    this.tickRate = 1000 / 20; // 20 times a second update to UI
    this.tickInterval = null;
    
    // Config
    this.rps = 10;
    this.autoScale = true;
    this.reqCount = 0;
    
    this.metrics = {
      totalRequests: 0,
      totalSuccess: 0,
      totalErrors: 0,
      queueLength: 0,
      averageLatency: 0,
    };
    
    this.requestQueue = [];
    
    // Initial servers
    for (let i = 1; i <= 3; i++) {
      this.addServer();
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.tickInterval = setInterval(() => this.tick(), this.tickRate);
    this.generateTraffic();
  }

  stop() {
    this.isRunning = false;
    clearInterval(this.tickInterval);
  }

  addServer() {
    const id = `server-${this.servers.length + 1}-${Date.now().toString().slice(-4)}`;
    const weight = Math.floor(Math.random() * 3) + 1; // weight 1-3
    const srv = new ServerNode(id, weight);
    this.servers.push(srv);
    this.broadcastState();
  }

  removeServer(id) {
    this.servers = this.servers.filter(s => s.id !== id);
    this.broadcastState();
  }
  
  killServer(id) {
     const srv = this.servers.find(s => s.id === id);
     if (srv) srv.kill();
  }
  
  reviveServer(id) {
     const srv = this.servers.find(s => s.id === id);
     if (srv) srv.revive();
  }

  setAlgorithm(alg) {
    this.loadBalancer.setAlgorithm(alg);
    this.broadcastState();
  }

  setRPS(rps) {
    this.rps = rps;
  }

  setAutoScale(val) {
    this.autoScale = val;
  }

  generateTraffic() {
    if (!this.isRunning) return;
    
    if (this.rps > 0) {
      const intervalMs = 1000 / this.rps;
      
      const generator = () => {
        if (!this.isRunning) return;
        this.createRequest();
        setTimeout(generator, 1000 / this.rps);
      };
      setTimeout(generator, intervalMs);
    } else {
        setTimeout(() => this.generateTraffic(), 1000); // Check again later
    }
  }

  createRequest(ip = null) {
    this.metrics.totalRequests++;
    this.reqCount++;
    const req = {
      id: `req-${this.reqCount}`,
      ip: ip || `192.168.1.${Math.floor(Math.random() * 255)}`,
      createdAt: Date.now()
    };
    
    this.requestQueue.push(req);
    
    // Emit event that request arrived at LB
    this.io.emit('request_arrived', req);
    
    this.routeNextRequest();
  }

  routeNextRequest() {
    if (this.requestQueue.length === 0) return;
    
    const req = this.requestQueue[0];
    const server = this.loadBalancer.route(req);
    
    if (server) {
      this.requestQueue.shift();
      // Emit event that request dispatched
      this.io.emit('request_dispatched', { req, serverId: server.id });
      
      server.processRequest(req).then(res => {
        if (res.status === 200) {
          this.metrics.totalSuccess++;
        } else {
          this.metrics.totalErrors++;
        }
        // Emit event that request completed
        this.io.emit('request_completed', { req, serverId: server.id, status: res.status, latency: res.latency });
      });
      
      // Attempt to route another if any left
      if (this.requestQueue.length > 0) {
        this.routeNextRequest();
      }
    }
  }

  tick() {
    // Retry routing queue if there are requests waiting
    if (this.requestQueue.length > 0) {
      this.routeNextRequest();
    }
    
    // Auto-scaler logic
    if (this.autoScale) {
        this.performAutoScale();
    }
    
    this.metrics.queueLength = this.requestQueue.length;
    
    // update average latency metric based on servers
    const healthy = this.servers.filter(s => s.isHealthy);
    if (healthy.length > 0) {
        const sum = healthy.reduce((acc, s) => acc + s.getAverageLatency(), 0);
        this.metrics.averageLatency = sum / healthy.length;
    }
    
    this.broadcastState();
  }
  
  performAutoScale() {
      const activeConns = this.servers.reduce((sum, s) => sum + s.activeConnections, 0);
      const healthyServers = this.servers.filter(s => s.isHealthy).length;
      
      if (healthyServers === 0 && this.servers.length < 10) {
          this.addServer();
      }
      
      if (healthyServers > 0 && (activeConns / healthyServers) > 8 && this.servers.length < 10) {
          this.addServer();
      } else if (healthyServers > 3 && (activeConns / healthyServers) < 2 && this.servers.length > 3) {
          const leastBusy = [...this.servers]
            .filter(s => s.isHealthy)
            .sort((a,b) => a.activeConnections - b.activeConnections)[0];
            
          if (leastBusy && leastBusy.activeConnections === 0) {
              this.removeServer(leastBusy.id);
          }
      }
  }

  broadcastState() {
    const state = {
      servers: this.servers.map(s => ({
        id: s.id,
        weight: s.weight,
        activeConnections: s.activeConnections,
        isHealthy: s.isHealthy,
        avgLatency: s.getAverageLatency().toFixed(2),
        totalRequests: s.totalRequests,
        totalErrors: s.totalErrors
      })),
      algorithm: this.loadBalancer.algorithm,
      rps: this.rps,
      autoScale: this.autoScale,
      metrics: this.metrics
    };
    this.io.emit('state_update', state);
  }
}

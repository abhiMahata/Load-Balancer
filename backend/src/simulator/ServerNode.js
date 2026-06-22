export default class ServerNode {
  constructor(id, weight = 1) {
    this.id = id;
    this.weight = weight;
    this.activeConnections = 0;
    this.totalRequests = 0;
    this.totalErrors = 0;
    this.isHealthy = true;
    this.latencies = []; // keep rolling average
    this.baseLatency = Math.random() * 20 + 10; // 10-30ms base latency
  }

  processRequest(request, engineTick) {
    this.activeConnections++;
    this.totalRequests++;
    
    // Simulate processing time
    // If under heavy load, latency increases
    const loadFactor = this.activeConnections / 10; 
    const currentLatency = this.baseLatency + (Math.random() * 5) + (loadFactor * 50);
    
    return new Promise((resolve) => {
      setTimeout(() => {
        this.activeConnections--;
        this.updateRollingLatency(currentLatency);
        
        // Simulate failure if unhealthy
        if (!this.isHealthy) {
            this.totalErrors++;
            resolve({ status: 500, serverId: this.id, latency: currentLatency, request });
        } else {
            resolve({ status: 200, serverId: this.id, latency: currentLatency, request });
        }
      }, currentLatency); // simulate real-time delay
    });
  }

  updateRollingLatency(latency) {
    this.latencies.push(latency);
    if (this.latencies.length > 20) this.latencies.shift();
  }

  getAverageLatency() {
    if (this.latencies.length === 0) return this.baseLatency;
    return this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length;
  }

  kill() {
    this.isHealthy = false;
  }

  revive() {
    this.isHealthy = true;
    this.activeConnections = 0;
  }
}

import crypto from 'crypto';

export default class LoadBalancer {
  constructor(servers) {
    this.servers = servers; // Reference to engine's servers
    this.algorithm = 'round_robin';
    this.rrIndex = 0;
  }

  setAlgorithm(alg) {
    this.algorithm = alg;
    this.rrIndex = 0;
  }

  getHealthyServers() {
    return this.servers.filter(s => s.isHealthy);
  }

  route(request) {
    const servers = this.getHealthyServers();
    if (servers.length === 0) return null;

    switch (this.algorithm) {
      case 'round_robin':
        return this.roundRobin(servers);
      case 'weighted_round_robin':
        return this.weightedRoundRobin(servers);
      case 'least_connections':
        return this.leastConnections(servers);
      case 'weighted_least_connections':
        return this.weightedLeastConnections(servers);
      case 'random':
        return this.random(servers);
      case 'ip_hash':
        return this.ipHash(servers, request.ip);
      case 'least_response_time':
        return this.leastResponseTime(servers);
      default:
        return this.roundRobin(servers);
    }
  }

  roundRobin(servers) {
    const server = servers[this.rrIndex % servers.length];
    this.rrIndex++;
    return server;
  }

  weightedRoundRobin(servers) {
    // Simplified WRR: expand array based on weight
    const pool = [];
    servers.forEach(s => {
      for (let i = 0; i < s.weight; i++) pool.push(s);
    });
    const server = pool[this.rrIndex % pool.length];
    this.rrIndex++;
    return server;
  }

  leastConnections(servers) {
    return servers.reduce((prev, curr) => 
      curr.activeConnections < prev.activeConnections ? curr : prev
    );
  }

  weightedLeastConnections(servers) {
    return servers.reduce((prev, curr) => {
      const prevRatio = prev.activeConnections / prev.weight;
      const currRatio = curr.activeConnections / curr.weight;
      return currRatio < prevRatio ? curr : prev;
    });
  }

  random(servers) {
    return servers[Math.floor(Math.random() * servers.length)];
  }

  ipHash(servers, ip) {
    const hash = crypto.createHash('md5').update(ip).digest('hex');
    const index = parseInt(hash, 16) % servers.length;
    return servers[index];
  }

  leastResponseTime(servers) {
    return servers.reduce((prev, curr) => 
      curr.getAverageLatency() < prev.getAverageLatency() ? curr : prev
    );
  }
}

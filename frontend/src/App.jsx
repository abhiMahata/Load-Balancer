import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import ControlPanel from './components/ControlPanel';
import NetworkGraph from './components/NetworkGraph';
import MetricsDashboard from './components/MetricsDashboard';

const socket = io('http://localhost:4000');

function App() {
  const [state, setState] = useState({
    servers: [],
    algorithm: 'round_robin',
    rps: 10,
    autoScale: true,
    metrics: {
      totalRequests: 0,
      totalSuccess: 0,
      totalErrors: 0,
      queueLength: 0,
      averageLatency: 0
    }
  });

  const [packets, setPackets] = useState([]);

  useEffect(() => {
    socket.on('state_update', (newState) => {
      setState(newState);
    });

    socket.on('request_dispatched', ({ req, serverId }) => {
      setPackets(p => [...p, { id: req.id, type: 'dispatch', to: serverId }]);
    });

    socket.on('request_completed', ({ req, serverId, status }) => {
      setPackets(p => p.filter(pkt => pkt.id !== req.id));
      // Could animate response back to client here if desired
    });

    return () => {
      socket.off('state_update');
      socket.off('request_dispatched');
      socket.off('request_completed');
    };
  }, []);

  const handleSetAlgorithm = (alg) => socket.emit('set_algorithm', alg);
  const handleSetRPS = (rps) => socket.emit('set_rps', rps);
  const handleSetAutoScale = (val) => socket.emit('set_autoscale', val);
  const handleAddServer = () => socket.emit('add_server');
  const handleKillServer = (id) => socket.emit('kill_server', id);
  const handleReviveServer = (id) => socket.emit('revive_server', id);

  return (
    <div className="app-container">
      {/* Left Sidebar */}
      <div className="glass-panel">
        <div style={{ marginBottom: '16px' }}>
          <h2>Configuration</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            Select the routing algorithm and adjust the simulated traffic volume (Requests Per Second). Enable Auto Scaling to allow the system to dynamically provision or terminate servers based on the active connection load.
          </p>
        </div>
        
        <ControlPanel 
          algorithm={state.algorithm}
          onSetAlgorithm={handleSetAlgorithm}
          rps={state.rps}
          onSetRPS={handleSetRPS}
          autoScale={state.autoScale}
          onSetAutoScale={handleSetAutoScale}
          onAddServer={handleAddServer}
        />
        
        <div className="server-list-mini">
          <h3>Server Pool ({state.servers.length})</h3>
          {state.servers.map(s => (
            <div key={s.id} className={`server-item-mini ${s.isHealthy ? '' : 'dead'}`}>
              <div className="server-info">
                <h4>{s.id.split('-').slice(0,2).join('-')}</h4>
                <p>Conn: {s.activeConnections} | W: {s.weight}</p>
              </div>
              <div className="server-actions">
                {s.isHealthy ? (
                  <button onClick={() => handleKillServer(s.id)}>Kill</button>
                ) : (
                  <button onClick={() => handleReviveServer(s.id)}>Revive</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Graph Area */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '16px' }}>
          <h2>Live Simulation</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            This visualization shows the Load Balancer (LB) receiving incoming requests and distributing them as packets to the backend server pool. Click on any server to simulate a hardware failure or to revive a crashed instance. Traffic will automatically bypass crashed instances.
          </p>
        </div>
        <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
          <NetworkGraph servers={state.servers} packets={packets} onKillServer={handleKillServer} onReviveServer={handleReviveServer} />
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="glass-panel">
        <div style={{ marginBottom: '16px' }}>
          <h2>System Metrics</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            Real-time telemetry of the cluster. Tracks total request volume, success/error rates based on server health, average response latency, and the number of requests waiting in the load balancer queue.
          </p>
        </div>
        
        <MetricsDashboard metrics={state.metrics} />
      </div>
    </div>
  );
}

export default App;

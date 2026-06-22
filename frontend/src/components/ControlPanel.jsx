import React from 'react';

const algorithms = [
  { id: 'round_robin', name: 'Round Robin' },
  { id: 'weighted_round_robin', name: 'Weighted Round Robin' },
  { id: 'least_connections', name: 'Least Connections' },
  { id: 'weighted_least_connections', name: 'Weighted Least Connections' },
  { id: 'random', name: 'Random' },
  { id: 'ip_hash', name: 'IP Hash' },
  { id: 'least_response_time', name: 'Least Response Time' },
];

export default function ControlPanel({ 
  algorithm, onSetAlgorithm, 
  rps, onSetRPS, 
  autoScale, onSetAutoScale,
  onAddServer
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      <div className="control-group">
        <label>Algorithm</label>
        <select value={algorithm} onChange={(e) => onSetAlgorithm(e.target.value)}>
          {algorithms.map(alg => (
            <option key={alg.id} value={alg.id}>{alg.name}</option>
          ))}
        </select>
      </div>

      <div className="control-group">
        <label>
          <span>Traffic (RPS)</span>
          <span style={{ color: 'var(--accent-blue)', fontWeight: 'bold' }}>{rps} / sec</span>
        </label>
        <input 
          type="range" 
          min="0" max="100" 
          value={rps} 
          onChange={(e) => onSetRPS(parseInt(e.target.value))}
        />
      </div>

      <div className="control-group">
        <label>Auto Scaling</label>
        <div className="toggle-container">
          <input 
            type="checkbox" 
            className="toggle-switch"
            checked={autoScale}
            onChange={(e) => onSetAutoScale(e.target.checked)}
          />
          <span style={{ fontSize: '0.875rem', color: autoScale ? 'var(--accent-green)' : 'var(--text-muted)' }}>
            {autoScale ? 'Enabled' : 'Disabled'}
          </span>
        </div>
      </div>

      <button className="btn btn-primary" onClick={onAddServer} style={{ marginTop: '8px' }}>
        + Add Server Manually
      </button>

    </div>
  );
}

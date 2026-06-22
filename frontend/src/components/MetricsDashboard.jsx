import React from 'react';
import { LineChart, Activity, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function MetricsDashboard({ metrics }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      <div className="metric-card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="metric-label">Total Requests</span>
          <Activity size={16} color="var(--text-muted)" />
        </div>
        <span className="metric-value">{metrics.totalRequests.toLocaleString()}</span>
      </div>

      <div className="metric-card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="metric-label">Success Rate</span>
          <CheckCircle size={16} color="var(--accent-green)" />
        </div>
        <span className="metric-value" style={{ color: 'var(--accent-green)' }}>
          {metrics.totalRequests > 0 
            ? ((metrics.totalSuccess / metrics.totalRequests) * 100).toFixed(1) 
            : 0}%
        </span>
      </div>
      
      <div className="metric-card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="metric-label">Error Rate</span>
          <XCircle size={16} color="var(--accent-red)" />
        </div>
        <span className="metric-value" style={{ color: 'var(--accent-red)' }}>
          {metrics.totalRequests > 0 
            ? ((metrics.totalErrors / metrics.totalRequests) * 100).toFixed(1) 
            : 0}%
        </span>
      </div>

      <div className="metric-card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="metric-label">Avg Latency</span>
          <Clock size={16} color="var(--text-muted)" />
        </div>
        <span className="metric-value">{metrics.averageLatency ? metrics.averageLatency.toFixed(0) : 0} ms</span>
      </div>

      <div className="metric-card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="metric-label">Queue Length</span>
          <LineChart size={16} color="var(--text-muted)" />
        </div>
        <span className="metric-value" style={{ color: metrics.queueLength > 50 ? 'var(--accent-red)' : 'var(--text-main)' }}>
          {metrics.queueLength}
        </span>
      </div>

    </div>
  );
}

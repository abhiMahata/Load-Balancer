import React, { useEffect, useState } from 'react';

export default function NetworkGraph({ servers, packets, onKillServer, onReviveServer }) {
  // We'll calculate positions dynamically
  // LB is at left: 20%, top: 50%
  // Servers are at left: 80%, top: evenly distributed
  
  const lbPos = { x: 20, y: 50 };
  
  const getServerPos = (index, total) => {
    if (total === 1) return { x: 80, y: 50 };
    const spacing = 80 / total; // Use 80% of vertical space
    const startY = 10 + (spacing / 2);
    return { x: 80, y: startY + (index * spacing) };
  };

  return (
    <div className="network-arena">
      {/* Background Grid (Optional, handled via CSS bg mostly) */}
      
      {/* Load Balancer */}
      <div className="node node-lb pulse-anim">
        LB
      </div>

      {/* Servers */}
      {servers.map((s, idx) => {
        const pos = getServerPos(idx, servers.length);
        return (
          <div 
            key={s.id} 
            className={`node node-server ${s.isHealthy ? 'healthy' : 'dead'}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            onClick={() => s.isHealthy ? onKillServer(s.id) : onReviveServer(s.id)}
            title={s.isHealthy ? "Click to simulate failure" : "Click to revive"}
          >
            <span className="conn-count">{s.activeConnections}</span>
            <span style={{ fontSize: '10px', marginTop: '4px' }}>W: {s.weight}</span>
          </div>
        );
      })}

      {/* Packets */}
      {packets.map(p => {
        const serverIdx = servers.findIndex(s => s.id === p.to);
        if (serverIdx === -1) return null;
        
        const dest = getServerPos(serverIdx, servers.length);
        
        return (
          <div 
            key={p.id}
            className="packet"
            style={{
              // Super simple animation via CSS variables or inline styles could be tricky since React state doesn't natively transition them smoothly without Framer Motion.
              // For a simple DOM approach, we can render the packet and let CSS keyframes handle a linear movement from LB to Server.
              left: `${lbPos.x}%`,
              top: `${lbPos.y}%`,
              animation: `movePacket${p.id} 0.5s linear forwards`
            }}
          >
             <style>
               {`
                 @keyframes movePacket${p.id} {
                   0% { left: ${lbPos.x}%; top: ${lbPos.y}%; }
                   100% { left: ${dest.x}%; top: ${dest.y}%; opacity: 0; }
                 }
               `}
             </style>
          </div>
        );
      })}
    </div>
  );
}

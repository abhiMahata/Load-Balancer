import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import Engine from './simulator/Engine.js';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const engine = new Engine(io);

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Send initial state immediately
  engine.broadcastState();

  socket.on('set_algorithm', (alg) => {
    engine.setAlgorithm(alg);
  });

  socket.on('set_rps', (rps) => {
    engine.setRPS(rps);
  });

  socket.on('set_autoscale', (val) => {
    engine.setAutoScale(val);
  });
  
  socket.on('add_server', () => {
    engine.addServer();
  });
  
  socket.on('kill_server', (id) => {
    engine.killServer(id);
  });
  
  socket.on('revive_server', (id) => {
    engine.reviveServer(id);
  });
  
  socket.on('remove_server', (id) => {
    engine.removeServer(id);
  });
  
  socket.on('simulate_request', () => {
    engine.createRequest();
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Simulator backend running on port ${PORT}`);
  engine.start();
});

import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import pool from '../config/database.js';

export function setupSockets(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      socket.userId = null;
      return next();
    }
    try {
      const p = jwt.verify(token, JWT_SECRET);
      socket.userId = p.id;
      socket.userRole = p.role;
      next();
    } catch {
      socket.userId = null;
      next();
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }
    socket.join('global');

    socket.on('chat:join', (room = 'global') => {
      socket.join(`chat:${room}`);
    });

    socket.on('chat:message', async (payload, cb) => {
      try {
        const { message, room = 'global' } = typeof payload === 'string' ? { message: payload } : payload;
        if (!message || !String(message).trim()) {
          if (cb) cb({ error: 'Empty message' });
          return;
        }
        if (!socket.userId) {
          if (cb) cb({ error: 'Login required to chat' });
          return;
        }

        const [r] = await pool.query(
          'INSERT INTO chat_messages (user_id, message, room) VALUES (?, ?, ?)',
          [socket.userId, String(message).slice(0, 2000), room]
        );

        const [[u]] = await pool.query('SELECT name FROM users WHERE id = ?', [socket.userId]);

        const out = {
          id: r.insertId,
          userId: socket.userId,
          userName: u?.name || 'User',
          message: String(message).trim(),
          room,
          timestamp: new Date().toISOString(),
        };

        io.to(`chat:${room}`).emit('chat:message', out);
        if (cb) cb({ ok: true, message: out });
      } catch (e) {
        console.error(e);
        if (cb) cb({ error: 'Failed to send' });
      }
    });

    socket.on('disconnect', () => {});
  });
}

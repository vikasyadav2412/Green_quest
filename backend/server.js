import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import detectPort from 'detect-port';
import fs from 'fs';
import path from 'path';

import authRoutes from './routes/authRoutes.js';
import gamesRoutes from './routes/gamesRoutes.js';
import coursesRoutes from './routes/coursesRoutes.js';
import chaptersRoutes from './routes/chaptersRoutes.js';
import lessonsRoutes from './routes/lessonsRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';
import notificationsRoutes from './routes/notificationsRoutes.js';
import achievementsRoutes from './routes/achievementsRoutes.js';
import challengesRoutes from './routes/challengesRoutes.js';
import schoolsRoutes from './routes/schoolsRoutes.js';
import usersRoutes from './routes/usersRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import gameCompletionRoutes from './routes/gameCompletionRoutes.js';
import { setupSockets } from './sockets/index.js';
import adminStudentsRoutes from './routes/adminStudentsRoutes.js';
import adminLearningRoutes from './routes/adminLearningRoutes.js';
import completeLessonRoutes from './routes/completeLessonRoutes.js';
import { ensureAppSchema } from './config/schemaBootstrap.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);
setupSockets(io);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/chapters', chaptersRoutes);
app.use('/api/lessons', lessonsRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/score', scoreRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/achievements', achievementsRoutes);
app.use('/api/challenges', challengesRoutes);
app.use('/api/schools', schoolsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/admin', adminStudentsRoutes);
app.use('/api/admin', adminLearningRoutes);
app.use('/api/chat', chatRoutes);
app.use('/chat', chatRoutes);
app.use('/api/game', gameCompletionRoutes);
app.use('/api', completeLessonRoutes);

// Public API aliases requested by the frontend spec. They use the same
// controllers and auth rules as the /api/* routes above.
app.use('/lessons', lessonsRoutes);
app.use('/chat', chatRoutes);
app.use('/leaderboard', leaderboardRoutes);
app.use('/score', scoreRoutes);
app.use('/', authRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Server error' });
});

// =========================
// 🚀 SERVER STARTUP WITH PORT DETECTION
// =========================
const DEFAULT_PORT = Number(process.env.PORT) || 5000;
const PID_FILE = path.join(process.cwd(), '.server.pid');

async function startServer() {
  try {
    await ensureAppSchema();

    // Check for existing server instance
    if (fs.existsSync(PID_FILE)) {
      try {
        const existingPid = parseInt(fs.readFileSync(PID_FILE, 'utf8'));
        process.kill(existingPid, 0); // Check if process exists
        console.log(`⚠️  Server already running with PID ${existingPid}`);
        console.log(`💡 Use 'npm run kill:port' to stop it, or 'npm run dev:clean' for clean restart`);
        process.exit(0);
      } catch (err) {
        // Process doesn't exist, remove stale PID file
        fs.unlinkSync(PID_FILE);
      }
    }

    // Find an available port starting from DEFAULT_PORT
    const port = await detectPort(DEFAULT_PORT);
    
    if (port !== DEFAULT_PORT) {
      console.log(`⚠️  Port ${DEFAULT_PORT} is busy, using port ${port} instead`);
    }

    server.listen(port, () => {
      // Write PID file
      fs.writeFileSync(PID_FILE, process.pid.toString());
      
      console.log(`🚀 GreenQuest API + Socket.io running on http://localhost:${port}`);
      console.log(`📡 WebSocket ready for real-time features`);
      console.log(`🔄 Development mode: Auto-restart enabled`);
      console.log(`🆔 Server PID: ${process.pid}`);
    });

    // Handle server errors
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${port} is already in use. Please try a different port.`);
        cleanup();
        process.exit(1);
      } else {
        console.error('❌ Server error:', err.message);
        cleanup();
        process.exit(1);
      }
    });

    // Graceful shutdown
    const cleanup = () => {
      if (fs.existsSync(PID_FILE)) {
        fs.unlinkSync(PID_FILE);
      }
    };

    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down server gracefully...');
      server.close(() => {
        console.log('✅ Server closed successfully');
        cleanup();
        process.exit(0);
      });
    });

    process.on('SIGTERM', () => {
      console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
      server.close(() => {
        console.log('✅ Server closed successfully');
        cleanup();
        process.exit(0);
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      console.error('❌ Uncaught Exception:', err);
      cleanup();
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      cleanup();
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    if (fs.existsSync(PID_FILE)) {
      fs.unlinkSync(PID_FILE);
    }
    process.exit(1);
  }
}

// Start the server
startServer();

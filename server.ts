import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize database
import './src/config/db.ts';

// Import routes
import authRoutes from './src/routes/authRoutes.ts';
import userRoutes from './src/routes/userRoutes.ts';
import requestRoutes from './src/routes/requestRoutes.ts';
import approvalRoutes from './src/routes/approvalRoutes.ts';
import sessionRoutes from './src/routes/sessionRoutes.ts';
import excelRoutes from './src/routes/excelRoutes.ts';
import declarationRoutes from './src/routes/declarationRoutes.ts';

// Import error middleware
import { errorHandler } from './src/middlewares/errorHandler.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Middleware
  app.use(helmet({
    contentSecurityPolicy: false, // Disable for development with Vite
  }));
  app.use(cors());
  app.use(morgan('dev'));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/requests', requestRoutes);
  app.use('/api/approvals', approvalRoutes);
  app.use('/api/sessions', sessionRoutes);
  app.use('/api/declarations', declarationRoutes);
  app.use('/api/excel', excelRoutes);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Error handling middleware
  app.use(errorHandler);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});

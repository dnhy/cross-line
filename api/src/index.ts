import express from 'express';
import cors from 'cors';
import { eventsRouter } from './routes/events';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/events', eventsRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// 启动本地开发服务器
const PORT = process.env.API_PORT || 3001;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 CrossLine API 服务运行于 http://localhost:${PORT}`);
    console.log(`📋 事件接口: http://localhost:${PORT}/api/events`);
    console.log(`❤️  健康检查: http://localhost:${PORT}/api/health`);
  });
}

// 导出给 Vercel Serverless 使用
export default app;

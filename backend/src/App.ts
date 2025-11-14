import express from 'express';
import emailRoutes from './routes/emailRoutes';

const app = express();

app.use(express.json());
app.use('/api/emails', emailRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK' }));

export default app;
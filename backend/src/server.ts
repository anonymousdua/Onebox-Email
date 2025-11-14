import dotenv from 'dotenv';
import express from 'express';
import emailRoutes from './routes/emailRoutes';
import { startIMAPSync } from './services/imapService';
import { initEmailIndex } from './services/elasticsearchService';

dotenv.config();

const app = express();
app.use(express.json());

app.use('/api/emails', emailRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  console.log(`Backend running on port ${PORT}`);
  await initEmailIndex();
  startIMAPSync(); // Start syncing
});
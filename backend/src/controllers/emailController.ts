import { Request, Response } from 'express';
import { searchEmails } from '../services/elasticsearchService';

export const searchEmailsHandler = async (req: Request, res: Response) => {
  try {
    const { q, account_id, folder } = req.query;
    const emails = await searchEmails(
      q as string,
      account_id as string,
      folder as string
    );
    res.json(emails);
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
};
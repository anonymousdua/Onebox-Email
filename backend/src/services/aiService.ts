import Groq from 'groq-sdk';
import { Email } from '../models/Email';
import dotenv from 'dotenv';
dotenv.config();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Simple rule-based + Groq fallback
export const categorizeEmail = async (subject: string, body: string): Promise<Email['category']> => {
  const text = `${subject} ${body}`.toLowerCase();

  if (text.includes('interview') || text.includes('meeting') || text.includes('available'))
    return 'Interested';
  if (text.includes('not interested') || text.includes('unsubscribe'))
    return 'Not Interested';
  if (text.includes('out of office') || text.includes('ooo'))
    return 'Out of Office';
  if (text.includes('spam') || text.includes('promotion'))
    return 'Spam';

  // Fallback to Groq (optional)
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Categorize this email into exactly one of: Interested, Meeting Booked, Not Interested, Spam, Out of Office. Respond with only the category name.`
        },
        { role: 'user', content: `Subject: ${subject}\nBody: ${body}` }
      ],
      model: 'llama3-8b-8192',
      temperature: 0,
      max_tokens: 10
    });

    const category = chatCompletion.choices[0]?.message?.content?.trim() || 'Spam';
    if (['Interested', 'Meeting Booked', 'Not Interested', 'Spam', 'Out of Office'].includes(category)) {
      return category as any;
    }
  } catch (e) {
    console.warn('Groq failed, defaulting to Spam');
  }

  return 'Spam';
};
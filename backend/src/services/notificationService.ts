import axios from 'axios';
import { Email } from '../models/Email';

export const notifyInterestedEmail = async (email: Email) => {
  // Slack
  if (process.env.SLACK_WEBHOOK_URL) {
    await axios.post(process.env.SLACK_WEBHOOK_URL, {
      text: `🆕 Interested email from ${email.from}: ${email.subject}`
    });
  }

  // Webhook.site
  if (process.env.WEBHOOK_URL) {
    await axios.post(process.env.WEBHOOK_URL, email);
  }
};
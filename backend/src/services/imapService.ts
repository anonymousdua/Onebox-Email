import { IMAP_ACCOUNTS } from '../config/imapAccounts';
import { simpleParser, ParsedMail } from 'mailparser';
import { ImapFlow } from 'imapflow';
import { Email } from '../models/Email';
import { indexEmail } from './elasticsearchService';
import { categorizeEmail } from './aiService';
import { notifyInterestedEmail } from './notificationService';
import { THIRTY_DAYS_MS } from '../config/constants';

async function parseEmailSource(source: any): Promise<ParsedMail> {
  const buffer = source instanceof Uint8Array ? Buffer.from(source) : source;
  return await simpleParser(buffer);
}

const getPlainText = (parsed: ParsedMail): string => {
  if (parsed.text) {
    return parsed.text;
  }
  if (parsed.html) {
    return parsed.html.replace(/<[^>]*>/g, '');
  }
  return '';
};

const getAddressText = (addresses: any): string => {
        if (!addresses) return '';
        if (Array.isArray(addresses)) {
          return addresses.map(a => a.text || a.address || '').join(', ');
        }
        return addresses.text || addresses.address || '';
};


export const startIMAPSync = () => {
  IMAP_ACCOUNTS.forEach(account => {
    connectAndSync(account).catch(err =>
      console.error(`Failed to sync ${account.user}:`, err)
    );
  });
};

const connectAndSync = async (account: any) => {
  const client = new ImapFlow({
    host: account.host,
    port: account.port,
    secure: account.tls,
    auth: { user: account.user, pass: account.password },
  });

  try {
    await client.connect();
    console.log(`✅ Connected to ${account.user}`);

    const mailbox = await client.mailboxOpen('INBOX');
    const since = Date.now() - THIRTY_DAYS_MS;

    // Fetch recent emails
    for await (const msg of client.fetch(`${mailbox.exists}:1`, {
      uid: true,
      envelope: true,
      internalDate: true,
      source: true
    })) {
      if (!msg.source) {
        console.warn(`Skipping message UID ${msg.uid} — no source available`);
        continue;
      }
      const internalDate = msg.internalDate
        ? new Date(msg.internalDate)
        : new Date();

      if (msg.internalDate && internalDate.getTime() < since) continue;

      const parsed = await parseEmailSource(msg.source);
      const email: Email = {
        id: `${account.account_id}-${msg.uid}`,
        account_id: account.account_id,
        from: getAddressText(parsed.from),
        to: getAddressText(parsed.to),
        subject: parsed.subject || '(no subject)',
        body:  getPlainText(parsed),
        date: internalDate,
        folder: 'INBOX',
        category: 'Spam',
        raw: msg.source.toString()
      };

      email.category = await categorizeEmail(email.subject, email.body);
      await indexEmail(email);
      if (email.category === 'Interested') {
        notifyInterestedEmail(email);
      }
    }

    // Real-time IDLE
    client.on('exists', async (event: { path: string; count: number; prevCount: number }) => {
  // If count didn't increase (or mailbox not tracked) ignore
  if (event.count === undefined || event.count <= mailbox.exists) return;

  // New messages arrived: sequence numbers start at previous exists + 1
  const startSeq = mailbox.exists + 1;
  const endSeq = event.count;
  const range = `${startSeq}:${endSeq}`;

  try {
    for await (const msg of client.fetch(range, {
      uid: true,
      envelope: true,
      internalDate: true,
      source: true
    })) {
      if (!msg.source) {
        console.warn(`Skipping new message UID ${msg.uid} — no source`);
        continue;
      }

      const internalDate = msg.internalDate ? new Date(msg.internalDate) : new Date();
      const parsed = await parseEmailSource(msg.source);
      const email: Email = {
        id: `${account.account_id}-${msg.uid}`,
        account_id: account.account_id,
        from: getAddressText(parsed.from),
        to: getAddressText(parsed.to),
        subject: parsed.subject || '(no subject)',
        body: getPlainText(parsed),
        date: internalDate,
        folder: 'INBOX',
        category: 'Spam',
        raw: msg.source.toString()
      };

      email.category = await categorizeEmail(email.subject, email.body);
      await indexEmail(email);
      if (email.category === 'Interested') {
        notifyInterestedEmail(email);
      }
    }

    // update local mailbox state to the new total
    mailbox.exists = event.count;
  } catch (fetchErr) {
    console.error('Error fetching new messages:', fetchErr);
  }
});

    await client.idle();
  } catch (err) {
    console.error(`IMAP error for ${account.user}:`, err);
  } finally {
    await client?.close?.();
  }
};
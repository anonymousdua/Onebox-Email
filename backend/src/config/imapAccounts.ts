import dotenv from 'dotenv';
dotenv.config();

export const IMAP_ACCOUNTS = [
  {
    user: process.env.IMAP_USER_1!,
    password: process.env.IMAP_PASSWORD_1!,
    host: "imap.gmail.com",
    port: 993,
    tls: true,
    account_id: "acc_1"
  },
  {
    user: process.env.IMAP_USER_2!,
    password: process.env.IMAP_PASSWORD_2!,
    host: "imap.gmail.com",
    port: 993,
    tls: true,
    account_id: "acc_2"
  }
];

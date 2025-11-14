export interface Email {
  id: string; // UID + account_id
  account_id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  date: Date;
  folder: string;
  category: 'Interested' | 'Meeting Booked' | 'Not Interested' | 'Spam' | 'Out of Office';
  raw: string;
}
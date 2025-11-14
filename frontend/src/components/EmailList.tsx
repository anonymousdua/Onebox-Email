import React from 'react';

interface Email {
  id: string;
  from: string;
  subject: string;
  body: string;
  date: string;
  account_id: string;
  folder: string;
  category: string;
}

interface EmailListProps {
  emails: Email[];
}

const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
    Interested: '#52c41a',
    'Meeting Booked': '#722ed1',
    'Not Interested': '#ff4d4f',
    Spam: '#d9d9d9',
    'Out of Office': '#13c2c2'
  };
  return colors[category] || '#bfbfbf';
};

export default function EmailList({ emails }: EmailListProps) {
  if (emails.length === 0) {
    return <p style={{ textAlign: 'center', color: '#888' }}>No emails found.</p>;
  }

  return (
    <div>
      {emails.map((email) => (
        <div
          key={email.id}
          style={{
            border: '1px solid #e8e8e8',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '16px',
            backgroundColor: '#fff',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>{email.from}</strong>
            <span
              style={{
                padding: '4px 8px',
                borderRadius: '4px',
                color: 'white',
                backgroundColor: getCategoryColor(email.category),
                fontSize: '0.85em',
                fontWeight: 'bold'
              }}
            >
              {email.category}
            </span>
          </div>

          <div style={{ margin: '8px 0', fontSize: '1.1em', fontWeight: 'bold' }}>
            {email.subject}
          </div>

          <div
            style={{
              color: '#555',
              marginBottom: '8px',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}
          >
            {email.body.length > 200 ? email.body.substring(0, 200) + '...' : email.body}
          </div>

          <div style={{ fontSize: '0.85em', color: '#888' }}>
            {new Date(email.date).toLocaleString()} • {email.account_id} • {email.folder}
          </div>
        </div>
      ))}
    </div>
  );
}
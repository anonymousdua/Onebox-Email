import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import EmailList from './components/EmailList';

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

export default function App() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (query: string, account_id: string, folder: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (account_id) params.append('account_id', account_id);
      if (folder) params.append('folder', folder);

      const response = await fetch(`/api/emails/search?${params}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setEmails(data);
    } catch (err) {
      console.error('Search error:', err);
      setEmails([]);
    } finally {
      setLoading(false);
    }
  };

  // Load all emails on mount
  useEffect(() => {
    handleSearch('', '', '');
  }, []);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ textAlign: 'center', color: '#333' }}>📧 Email Onebox</h1>

      <SearchBar onSearch={handleSearch} />

      {loading ? (
        <p style={{ textAlign: 'center' }}>Loading emails...</p>
      ) : (
        <EmailList emails={emails} />
      )}
    </div>
  );
}
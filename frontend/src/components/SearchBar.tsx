import { useState, ChangeEvent } from 'react';

interface SearchBarProps {
  onSearch: (query: string, account: string, folder: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [account, setAccount] = useState('');
  const [folder, setFolder] = useState('');

  const handleChange = () => {
    onSearch(query, account, folder);
  };

  return (
    <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
      <h2 style={{ marginTop: 0 }}>🔍 Email Search</h2>

      <input
        type="text"
        placeholder="Search subject, body, or sender..."
        value={query}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
        style={{
          width: '300px',
          padding: '8px',
          marginRight: '12px',
          borderRadius: '4px',
          border: '1px solid #ccc'
        }}
      />

      <select
        value={account}
        onChange={(e) => setAccount(e.target.value)}
        style={{ padding: '8px', marginRight: '12px', borderRadius: '4px' }}
      >
        <option value="">All Accounts</option>
        <option value="acc_1">Account 1</option>
        <option value="acc_2">Account 2</option>
      </select>

      <select
        value={folder}
        onChange={(e) => setFolder(e.target.value)}
        style={{ padding: '8px', marginRight: '12px', borderRadius: '4px' }}
      >
        <option value="">All Folders</option>
        <option value="INBOX">Inbox</option>
      </select>

      <button
        onClick={handleChange}
        style={{
          padding: '8px 16px',
          backgroundColor: '#1890ff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Search
      </button>
    </div>
  );
}
import { useState } from 'react';

export default function ListToolbar({ search, onSearch, placeholder, children }) {
  const [text, setText] = useState(search || '');

  const submit = (e) => {
    e.preventDefault();
    onSearch(text.trim());
  };
  const clear = () => {
    setText('');
    onSearch('');
  };

  return (
    <form className="list-toolbar" onSubmit={submit}>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={60} />
      <button className="btn btn-primary btn-sm">Search</button>
      {search && (
        <button type="button" className="btn btn-outline btn-sm" onClick={clear}>
          Clear
        </button>
      )}
      {children}
    </form>
  );
}
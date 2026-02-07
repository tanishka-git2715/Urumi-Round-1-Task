import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [stores, setStores] = useState([]);
  const [newStoreName, setNewStoreName] = useState('');
  const [storeType, setStoreType] = useState('WooCommerce');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStores = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/stores');
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      setStores(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Backend unreachable');
    }
  };

  useEffect(() => {
    fetchStores();
    const interval = setInterval(fetchStores, 5000);
    return () => clearInterval(interval);
  }, []);

  const createStore = async () => {
    if (!newStoreName) return;
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/stores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newStoreName, type: storeType }),
      });
      if (!res.ok) throw new Error('Failed');
      setNewStoreName('');
      fetchStores();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteStore = async (name) => {
    try {
      await fetch(`http://localhost:4000/api/stores/${name}`, { method: 'DELETE' });
      fetchStores();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="App" style={{ minHeight: '100vh', padding: '20px' }}>
      <header className="App-header">
        <h1>Urumi Store Orchestrator</h1>
        {error && <p style={{ color: '#ef4444' }}>{error}</p>}
      </header>
      <main>
        <div className="controls">
          <input
            type="text"
            placeholder="Store Name"
            value={newStoreName}
            onChange={(e) => setNewStoreName(e.target.value)}
          />
          <select
            value={storeType}
            onChange={(e) => setStoreType(e.target.value)}
            style={{ padding: '10px', borderRadius: '8px', marginRight: '10px', background: '#334155', color: 'white', border: 'none' }}
          >
            <option value="WooCommerce">WooCommerce</option>
            <option value="MedusaJS">MedusaJS (Soon)</option>
          </select>
          <button onClick={createStore} disabled={loading}>
            {loading ? '...' : 'Create Store'}
          </button>
        </div>

        <div className="store-grid">
          {stores.map(store => (
            <div key={store.name} className="store-card">
              <h3>{store.name}</h3>
              <p>Status: <span className={`status-${(store.status || '').toLowerCase()}`}>{store.status}</span></p>
              <p>Type: {store.type}</p>
              <p>URL: <a href={store.url} target="_blank" rel="noreferrer">{store.url}</a></p>
              <p>Created: {new Date(store.createdAt).toLocaleString()}</p>
              <button className="delete-btn" onClick={() => deleteStore(store.name)}>Delete</button>
            </div>
          ))}
          {stores.length === 0 && !error && <p>No stores.</p>}
        </div>
      </main>
    </div>
  );
}

export default App;

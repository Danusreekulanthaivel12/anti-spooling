import React from 'react';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <div className="app-container">
      <header>
        <h1>GeoShield Intelligence</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Real-time Anti-Spoofing Monitoring</p>
      </header>
      <main>
        <Dashboard />
      </main>
    </div>
  );
}

export default App;

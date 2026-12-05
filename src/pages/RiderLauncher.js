import React from 'react';

export default function RiderLauncher() {
  return (
    <div className="page-content rider-launcher">
      <h2>Rider App</h2>
      <p>This page helps you launch the separate Rider app prototype we added at <code>/rider-app</code>.</p>
      <p>To run it locally in development:</p>
      <pre style={{ background: '#f6f8fa', padding: 12, borderRadius: 6 }}>
{`cd rider-app
npm install
npm start`}
      </pre>
      <p>Once the Rider dev server is running (usually on <code>http://localhost:3001</code>), you can load it here:</p>
      <iframe title="Rider App" src="http://localhost:3001" style={{ width: '100%', height: 600, border: '1px solid #ddd' }} />
    </div>
  );
}

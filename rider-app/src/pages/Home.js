import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="rider-home">
      <h1>Welcome to Rider App (Prototype)</h1>
      <p>This is a simple starting point for the rider experience.</p>
      <p>
        <Link to="/request">Request a ride</Link>
      </p>
    </div>
  );
}

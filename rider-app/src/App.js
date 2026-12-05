import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import RequestRide from './pages/RequestRide';
import RideHistory from './pages/RideHistory';
import DriverList from './pages/DriverList';
import Profile from './pages/Profile';

export default function App() {
  return (
    <div className="rider-app">
      <nav className="rider-nav">
        <Link to="/">Home</Link>
        {' | '}
        <Link to="/request">Request Ride</Link>
        {' | '}
        <Link to="/drivers">Drivers</Link>
        {' | '}
        <Link to="/history">History</Link>
        {' | '}
        <Link to="/profile">Profile</Link>
      </nav>

      <main className="rider-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/request" element={<RequestRide />} />
          <Route path="/drivers" element={<DriverList />} />
          <Route path="/history" element={<RideHistory />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
}

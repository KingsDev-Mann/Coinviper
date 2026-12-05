import React from 'react';
import MapView from '../components/MapView';

export default function RequestRide() {
  return (
    <div className="request-ride">
      <h2>Request a Ride</h2>
      <MapView />

      <form className="ride-form" onSubmit={(e) => e.preventDefault()}>
        <label>
          Pickup
          <input placeholder="Enter pickup location" />
        </label>
        <label>
          Destination
          <input placeholder="Enter destination" />
        </label>
        <button type="submit">Request</button>
      </form>
    </div>
  );
}

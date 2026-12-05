# Rider App (Prototype)

A minimal JavaScript React scaffold for a rider app (prototype). This is intended to live in the workspace root under `rider-app`.

Quick start:

- cd rider-app
- npm install
- npm start

Tip: The Rider app dev server uses PORT=3001 (configured in `.env`); run it in a separate terminal so you can open it at http://localhost:3001


Notes:
- Uses `react-router-dom` for simple routing.
- Map is a placeholder; integrate Mapbox/Google Maps as needed.

Integration:
- From the main app, visit `/rider` which includes a launcher and an iframe pointing to the Rider dev server.
- Start the Rider app in a separate terminal (`cd rider-app && npm install && npm start`) and open http://localhost:3001.

Next steps:
- Replace the map placeholder with a mapping provider, add real ride requesting backend, and wire up driver availability.

# Ask the Captain

Ask the Captain is a calm, mobile-first chat app where visitors can ask Captain Sam, an AI airline pilot character, questions about flying and flight anxiety.

## Requirements

- Node.js 18 or newer

## Setup

1. Install root and app dependencies:

   ```bash
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

2. Start both apps:

   ```bash
   npm run dev
   ```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:3001`.

## Scripts

- `npm run dev` - starts the React client and Express server
- `npm run build` - builds both apps

## Environment variables

### Server

- `PORT` - Express server port (default: `3001`)

### Client

- `VITE_API_URL` - optional deployed backend URL, for example `https://captain-api.example.com`

## Deployment

### Frontend

Deploy `client/` to Vercel or Netlify. Set the build command to `npm run build`, the output directory to `dist`, and add:

```env
VITE_API_URL=https://your-backend-host.example.com
```

### Backend

Deploy `server/` to Render or Railway. Use `npm install && npm run build` as a build command and `npm start` as the start command. No API key is required. Ensure the server allows the frontend's origin through CORS.

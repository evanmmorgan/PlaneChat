# Ask the Captain

Ask the Captain is a calm, mobile-first chat app where visitors can ask Captain Sam, an AI airline pilot character, questions about flying and flight anxiety.

## Requirements

- Node.js 18 or newer
- An Anthropic API key

## Setup

1. Install root and app dependencies:

   ```bash
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

2. Create a local environment file:

   ```bash
   copy .env.example .env
   ```

   On macOS or Linux, use `cp .env.example .env` instead.

3. Get an API key from the [Anthropic Console](https://console.anthropic.com/), then set it in `.env`:

   ```env
   ANTHROPIC_API_KEY=your_key_here
   PORT=3001
   ```

   Keep the key in `.env` on the server. Never add it to `VITE_*` variables or client code.

4. Start both apps:

   ```bash
   npm run dev
   ```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:3001`.

## Scripts

- `npm run dev` - starts the React client and Express server
- `npm run build` - builds both apps

## Environment variables

### Server

- `ANTHROPIC_API_KEY` - Anthropic API key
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

Deploy `server/` to Render or Railway. Use `npm install && npm run build` as a build command and `npm start` as the start command. Set `ANTHROPIC_API_KEY` in the hosting provider's secret/environment settings. Ensure the server allows the frontend's origin through CORS.

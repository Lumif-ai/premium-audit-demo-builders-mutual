# Email API Server

Lightweight Express.js server for handling SendGrid email notifications. This server runs separately from the frontend to avoid CORS issues when calling SendGrid's API.

## Setup

1. Install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Create a `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

3. Add your SendGrid API key to `.env`:
   ```
   SENDGRID_API_KEY=your_actual_api_key_here
   ```

## Running the Server

### Development
```bash
npm run dev
```

This will start the server on port 3001 (or the port specified in `.env`).

### Production
```bash
npm run build
npm start
```

## API Endpoints

### POST `/api/send-audit-email`

Sends an email notification when an audit is started.

**Request Body:**
```json
{
  "policy": {
    "id": "string",
    "name": "string",
    "policyNumber": "string",
    ...
  },
  "audit": {
    "id": "string",
    "policyId": "string",
    ...
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email sent successfully"
}
```

### GET `/health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "sendgrid-email-api"
}
```

## Environment Variables

- `SENDGRID_API_KEY` - Your SendGrid API key (required)
- `SENDGRID_FROM_EMAIL` - Email address to send from (default: noreply@lumif.ai)
- `PORT` - Server port (default: 3001)
- `FRONTEND_URL` - Frontend URL for CORS and email links (default: http://localhost:5173)

## Running Both Frontend and Server

From the root directory, you can run both the frontend and server together:

```bash
npm run dev:all
```

Or run them separately:
- Frontend: `npm run dev` (from root)
- Server: `npm run dev:server` (from root, or `npm run dev` from server directory)

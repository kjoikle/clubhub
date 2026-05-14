# ClubHub

A club management platform built on a Next.js frontend (TypeScript) and Flask backend (Python).

## Project Structure

```
...
├── backend/         # Flask backend
│   ├── app/
│   │   ├── app.py   # Main application file
│   │   ├── routes/  # API routes
│   │   └── utils/
│   ├── requirements.txt
|   ├── tests/       # backend tests
│   └── venv/        # (virtual environment, in .gitignore)
|   |__ .env         # env information (supabase api key and url stored here)
├── frontend/        # Next.js frontend
│   ├── public/
│   └── src/
│       ├── app/     # App router directory
│       │   ├── api/ # API routes that call the Flask backend
│       │   ├── (club-navbar)/ # groups pages that come after the user selects a club
│       │   ├── (root-navbar)/ # groups pages that come before the user selects a specific club
│       │   └── page.tsx
|       ├── components/  # components organized by where they are used in the application
|       ├── lib/     # helpers
|       ├── types/   # types
│       └── config/

...

```

## Prerequisites

- Node.js (v14 or later)
- Python 3.8 or later
- npm (comes with Node.js)

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:

   ```bash
   # On macOS/Linux
   python3 -m venv venv
   source venv/bin/activate

   # On Windows
   python -m venv venv
   .\venv\Scripts\activate
   ```

3. Install Python dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Create a .env file:
   Add these two lines with the appropriate database url and key in .env

   ```bash
   NEXT_PUBLIC_SUPABASE_URL= YOUR_DATABASE_URL
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= YOUR_DATABASE_KEY
   ```

5. Run the Flask development server:
   ```bash
   python -m app.app
   ```
   The backend will be available at `http://localhost:5050`

### Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install Node.js dependencies:

   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:3000`

## Available Scripts

In the frontend directory, you can run:

- `npm run dev`: Start the development server with Turbopack
- `npm run build`: Build the application for production
- `npm start`: Start the production server (after building)
- `npm run lint`: Run ESLint
- `npm run test`: Run frontend tests

## Testing

See the respective README file in each section of the codebase (frontend and backend/tests) for information, **including coverage reports**, on the testing for the application.

[Frontend Testing Info](frontend/README.md)

[Backend Testing Info](backend/tests/README.md)

## Test Account

If you want to see what an active account might look like, log in to the following account which already has a bunch of data inputted:

User: fake@fake.com
Password: password

View the club: TestClub

## Update Since Our Demo!

Check out the Analytics page for graphical representations of the club data! 

<img width="709" height="676" alt="Screenshot 2025-11-30 at 12 03 16 PM" src="https://github.com/user-attachments/assets/d5026649-974c-4037-a95c-3492254372db" />

<img width="716" height="778" alt="Screenshot 2025-11-30 at 12 08 56 PM" src="https://github.com/user-attachments/assets/d96487d3-8ed8-4098-9112-aaabc98d8f52" />

## Database Schema

Our database and auth is handled by Supabase. This is our database schema:

<img width="640" height="541" alt="Screenshot 2025-11-30 at 12 09 39 PM" src="https://github.com/user-attachments/assets/9c3944ab-4ed3-4a80-b3bd-e44767a6d7a1" />

## Development

- The backend runs on port 5050 by default
- The frontend runs on port 3000 by default
- CORS is configured to allow communication between Next.js and Flask
- The frontend uses Next.js App Router for routing
- API routes are implemented in the `app/api` directory. These are used to fetch information from the backend Flask service.
- The application is set up with TypeScript and Tailwind CSS

## Deployment Information

The application is deployed via render.com with the frontend and backend deployed as separate services. The CI/CD pipeline is configured so that a new deploy is triggered upon every push to main (i.e. when a PR is accepted and merged to main). Since we are on the free tier of the service, requests may take some time to spin up.

Backend URL: https://clubhub-backend-q47s.onrender.com

Frontend URL: https://clubhub-ufv7.onrender.com

## Metrics Milestone

Information on this can be found in the docs: [MAB Testing Docs](docs/MAB_TESTING.md)

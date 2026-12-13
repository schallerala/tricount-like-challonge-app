# Challonge Score Report Mini-App

> ⚠️ disclaimer, did one shot this mini-app during an afternoon to hold a tiny tournament between the BCMarly and BCAvry.
>
> Many improvements can be done. Like structure is not the based between RSC and client side components for example or i18n/mix between French and English. Or warning in the console between mix of dependency version.

A Next.js web application that allows tournament participants to self-report scores for their matches in Challonge tournaments. This application is particularly well-suited for Swiss tournament formats but should work with other tournament formats supported by Challonge.

## Features

- **Participant Authentication**: Participants log in as a participant of a Challonge tournament.
  - Tournament which has to be created before hand and participants added into it too. Then, the `tournament id` should be set as env variable before build time (as built to the client side code)
- **Match Score Reporting**: Players can view and report scores for their current open matches.
- **Station Display**: Shows assigned game stations for matches (if configured in Challonge).
- **Real-time Updates**: Refresh functionality to see the latest match status.
- **Tournament Overview**: Link to the tournament bracket on Challonge for a complete overview.

## Getting Started

### Prerequisites

- Node.js (v22 or newer)
- [nub](https://nubjs.com/) for local development (`pnpm` is also supported)
- A Challonge API App (https://connect.challonge.com/challonge/apps) with an API client id and secret
- A tournament created on Challonge

### Environment Variables

Create a `.env.local` file with the following variables:

```
# Following is created using: `npx auth secret` command. Read more: https://cli.authjs.dev
AUTH_SECRET=...
CHALLONGE_CLIENT_ID=your_client_id
CHALLONGE_CLIENT_SECRET=your_client_secret
```

### Installation

1. Clone the repository
2. Install dependencies:

```bash
nub install
```

3. Run the development server:

```bash
nub run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building & Linting

```bash
nub run lint
nub run build
nub run start
```

> **Note:** `pnpm-lock.yaml` and the `packageManager` field in `package.json` are kept for Render.com native Node.js + pnpm deployment compatibility. `nub` natively reads and writes `pnpm-lock.yaml`. For Render.com deployments, configure `/api/health` as the Health Check Path.

## Usage

1. **Login**: Participants select their name from the list of tournament participants
2. **View Current Match**: The app displays the participant's current open match
3. **Report Scores**: Enter scores for each player and submit
4. **View Tournament**: Access the complete tournament bracket via the Challonge link

## Challonge API Integration

This application uses Challonge's v2 API. To set up API access:

1. Register your app at: https://connect.challonge.com/challonge/apps
2. Obtain your client ID and secret
3. Add them to your environment variables

### API Documentation

- Challonge API v2 Documentation: https://transparent-pen-8a5.notion.site/Challonge-API-v2-1-Connect-Documentation-ab016fd6b875474b9b67b9d8f8590497
- OpenAPI/Swagger of v2 API (for now, does not work): https://api.challonge.com/v2/api_docs/single_swagger_doc#
- Postman Collection: https://documenter.getpostman.com/view/11915787/U16jN6TK

## Tech Stack

- [Next.js](https://nextjs.org/) - React framework with server components
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Next Auth](https://next-auth.js.org/) - Authentication
- [Mantine UI](https://mantine.dev/) - UI components
- [Tailwind CSS](https://tailwindcss.com/) - Styling

## TODO

- Migrate authentication from NextAuth to [better-auth](https://www.better-auth.com/) in the future.

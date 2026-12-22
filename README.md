# Jeevan Bhatt — Personal Portfolio & CMS

Personal portfolio website and Firebase-powered content management dashboard for **Jeevan Bhatt** (`jeevanbhatt.com.np`).

## Features

- **Public Portfolio Routes**: `/`, `/about`, `/projects`, `/projects/:slug`, `/skills`, `/experience`, `/services`, `/achievements`, `/contact`, and a custom 404 page.
- **Dark / Light Mode**: Obsidian dark theme (`#0B0D10`, `#12151A`, `#191D23`, `#FFC928` yellow accent) with Space Grotesk headings, Inter body text, and a persisted light/dark toggle.
- **Dynamic Admin CMS (`/admin`)**: Secured with Firebase Authentication and verified administrator authorization (`firestore.rules` + `storage.rules`). Manage Profile, Projects (with thumbnail & multi-screenshot uploads), Skills, Experience, Education, Services, Achievements/Certificates, Contact Messages, Resume PDF, and Website Settings/SEO.
- **SEO Ready**: Dynamic page titles, meta descriptions, OpenGraph & Twitter cards, canonical URLs, `public/robots.txt`, `public/sitemap.xml`, and Person JSON-LD structured data.

## Environment Variables

When running inside Google AI Studio, Firebase is automatically connected via `firebase-applet-config.json`.

For standalone local or external deployments, copy `.env.example` to `.env` and populate:

```env
VITE_FIREBASE_API_KEY="YOUR_FIREBASE_API_KEY"
VITE_FIREBASE_AUTH_DOMAIN="YOUR_PROJECT.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="YOUR_PROJECT_ID"
VITE_FIREBASE_STORAGE_BUCKET="YOUR_PROJECT.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="YOUR_MESSAGING_SENDER_ID"
VITE_FIREBASE_APP_ID="YOUR_APP_ID"
VITE_FIREBASE_DATABASE_ID="ai-studio-52e86a00-6213-4013-a32b-46cbba02cf4a"
```

## Firebase Setup

1. Create or open your Firebase project (`airy-foundation-03rp2`).
2. In **Authentication → Sign-in method**, Google Sign-In is enabled by default. Optionally enable **Email/Password** if you also want password sign-in on `/admin/login`.
3. In **Firestore Database**, deploy `firestore.rules` (`firebase deploy --only firestore:rules`).
4. In **Storage**, enable Firebase Storage and deploy `storage.rules` (`firebase deploy --only storage:rules`).

Collections used:
`users`, `profile`, `projects`, `skills`, `experience`, `education`, `services`, `achievements`, `messages`, `settings`, `admins`.

Storage folders used:
`profile/`, `projects/`, `certificates/`, `resume/`.

## Admin Account Setup

1. Navigate to `/admin/login`.
2. Sign in with **Google** using the verified authorized administrator email (`bhattjeevan90@gmail.com`).
3. On first visit to `/admin`, click **Save Starter Content** to persist the initial editable portfolio records to Cloud Firestore.
4. To grant additional admins, add a document at `admins/{uid}` in Cloud Firestore from the Firebase Console.

## Local Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Production Build & Deployment

```bash
npm run build
npm run preview
```

To deploy to Firebase Hosting:

```bash
npm install -g firebase-tools
firebase login
firebase deploy
```

> **Note**: Always review `firestore.rules` and `storage.rules` carefully before broad public launch to ensure access controls match your production requirements.

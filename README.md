# Diwali Crackers Store

A premium online store for Diwali crackers and fireworks, including ground chakkars, flower pots, rockets, bombs, sparklers, and festive gift boxes.

It is a React single-page app backed by Firebase, with a shopping cart, checkout, customer accounts, order history, and an admin dashboard.

## Features

- **Storefront:** home page, shop with category filter and search, categories page, and a product detail modal.
- **Cart and checkout:** Cash on Delivery (COD) is always available. Online payment via Razorpay runs in simulation mode when no Razorpay key is configured.
- **Customer accounts:** sign in with Google, then use the My Orders page and the order confirmation page.
- **Admin dashboard:** open `/admin` or `#admin`. Manage orders, products, customers, settings, and notifications.
- **Realtime:** the product catalog and settings update live from Firestore. An admin who is signed in gets a browser notification and a sound chime when a new order arrives.
- **PWA:** installable on mobile and desktop, with an offline indicator and a Firebase Cloud Messaging service worker.

## Tech stack

- React 19 and TypeScript
- Vite 8 and Tailwind CSS 4
- Firebase: Auth, Firestore, Storage, and Cloud Messaging
- Motion (animations) and Lucide (icons)

## Getting started

### Prerequisites

- Node.js (a current LTS release)
- A Firebase project with a web app registered

### 1. Clone and install

```bash
git clone https://github.com/Kadari1Sanjay/Cracker_Website.git
cd Cracker_Website
npm install
```

The repo also includes `bun.lock`, so `bun install` works too.

### 2. Add your Firebase config

The app imports `firebase-applet-config.json`, which is gitignored so your keys are never committed. Create it from the template:

```bash
cp firebase-applet-config.example.json firebase-applet-config.json
```

Fill in the values from **Firebase console → Project settings → Your apps → Web app config**:

| Key | Description |
| --- | --- |
| `projectId` | Firebase project ID |
| `appId` | Web app ID |
| `apiKey` | Firebase web API key |
| `authDomain` | `<projectId>.firebaseapp.com` |
| `firestoreDatabaseId` | Firestore database ID (use `(default)` for the default database) |
| `storageBucket` | Storage bucket name |
| `messagingSenderId` | Sender ID for Cloud Messaging |
| `measurementId` | Not read by the current code; leave empty |
| `oAuthClientId` | Not read by the current code; Google sign-in uses Firebase Auth |
| `recaptchaSiteKey` | Not read by the current code; leave empty |

### 3. Optional environment variables

```bash
cp .env.example .env.local
```

- `VITE_RAZORPAY_KEY_ID`: your Razorpay public key ID. Leave it empty to use simulation mode. This is the only variable the app reads.
- `GEMINI_API_KEY`, `APP_URL`, `RAZORPAY_KEY_SECRET`: placeholders in `.env.example` for server-side use. No file in this repo reads them.

Never put `RAZORPAY_KEY_SECRET` or other private keys in any file that is served to the browser.

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server on port 3000 |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Type-checks the project with `tsc --noEmit` |
| `npm run clean` | Removes `dist/` and `server.js` |

## Project structure

```
src/
├── App.tsx              # Top-level routing and layout
├── pages/               # Storefront pages and pages/admin/ dashboard screens
├── components/          # Navbar, ProductCard, ProductDetailModal, and more
├── context/             # Auth, Cart, and Settings providers
├── services/            # Store, payment, and notification services
├── firebase/            # Firebase initialisation and error helpers
├── data/                # Seed catalog and product asset mapping
├── hooks/               # Custom hooks (PWA install)
├── utils/               # Image optimiser and WhatsApp helper
└── types/               # Shared TypeScript types
public/                  # PWA manifest, icons, and Firebase messaging service worker
firestore.rules          # Firestore security rules
storage.rules            # Storage security rules
firebase.json            # Points the Firebase CLI at the rules files
security_spec.md         # Security model notes
```

## Firebase

Deploy the security rules with the Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,storage
```

`firestore.rules.test.ts` is a specification stub: its assertions are still comments, not runnable tests. `security_spec.md` describes the intended access model.

## Security notes

- The following are gitignored: `.env*`, `firebase-applet-config.json`, service account and key files, and `.aistudio/`.
- A Firebase web API key is not a secret in the usual sense because it is sent to every browser. Restrict it anyway in **Google Cloud Console → APIs & Services → Credentials** to your site's HTTP referrers and to the Firebase APIs.
- Do not commit real keys. If one is exposed, rotate it.

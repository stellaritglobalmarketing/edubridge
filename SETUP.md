# EduBridge India — Setup Guide

This guide takes you from a freshly-cloned repo to a fully-working production
deployment in roughly 60 minutes. The app **already runs in mock mode** with the
placeholder values in `.env.local.example` — no real keys are required to demo
the entire UI.

## Prerequisites
- Node.js 18+ and Yarn
- A Firebase project (free Spark tier is enough to start)
- A Google AI Studio account (Gemini free tier)
- A Twilio account (free trial)

---

### Step 1 — Create your Firebase project
1. Go to https://console.firebase.google.com and create a new project.
2. Enable **Authentication → Phone** sign-in method. Add your phone number to
   the test list so you don't pay for live SMS during dev.
3. Create a **Firestore** database (start in test mode for now).
4. Open **Project Settings → General → Your apps → Add app → Web**.
5. Copy the config values into the `NEXT_PUBLIC_FIREBASE_*` slots in
   `.env.local`.
6. Open **Project Settings → Service Accounts → Generate new private key**.
   Copy `client_email` into `FIREBASE_ADMIN_CLIENT_EMAIL`, and the raw
   `private_key` (the whole `-----BEGIN PRIVATE KEY-----` block, with `\n`
   replaced by literal newlines) into `FIREBASE_ADMIN_PRIVATE_KEY`.

### Step 2 — Get your Gemini API key
1. Go to https://aistudio.google.com/app/apikey.
2. Click **Create API Key** in any Google Cloud project.
3. Paste the value into `GEMINI_API_KEY` in `.env.local`.
4. Free tier: 60 requests/minute is enough for early traffic.

### Step 3 — Set up Twilio WhatsApp Sandbox
1. Sign up at https://www.twilio.com.
2. Activate the **WhatsApp Sandbox** under Messaging → Try it out → WhatsApp.
3. From your phone, send the activation code (e.g. `join apple-banana`) to
   `+1 415 523 8886`.
4. Copy your `Account SID` and `Auth Token` into
   `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN`.
5. Keep `TWILIO_WHATSAPP_FROM=whatsapp:+14155238886` while in sandbox; replace
   with your own approved number when you go live.

### Step 4 — Configure environment variables locally
```bash
cp .env.local.example .env.local
# then edit .env.local and replace every REPLACE_WITH_* value
```
Leave any value you don't have yet as `REPLACE_WITH_*` — the app will fall
back to mock data for that integration.

### Step 5 — Install dependencies
```bash
yarn install
```

### Step 6 — Run locally
```bash
yarn dev
# Open http://localhost:3000
```
Demo credentials:
- Student login: any 10-digit phone + any 6-digit OTP.
- Coaching partner: `partner@unacademy.com` (any password) at `/coaching/login`.
- Public demo (zero login): `/demo`.

### Step 7 — Seed the question bank
Once Firestore is configured, run:
```bash
curl -X POST "https://YOUR_DOMAIN/api/seed?secret=YOUR_SEED_SECRET"
```
This populates the `questions` collection with the ~150 seed PYQs across all
exams. The app falls back to in-memory mock questions if you skip this step.

### Step 8 — Deploy to Vercel
1. Push the repo to GitHub.
2. Import the project in Vercel (https://vercel.com/new).
3. In **Project Settings → Environment Variables**, paste every key from your
   `.env.local`.
4. Click **Deploy**. Vercel auto-detects Next.js.

### Step 9 — Point Twilio webhook at your deployment
1. In Twilio Console → Messaging → WhatsApp → Sandbox Settings, set the
   incoming webhook to:
   ```
   https://your-vercel-url.vercel.app/api/whatsapp/webhook
   ```
2. Method: **POST**.

### Step 10 — End-to-end smoke test
1. From your phone, send any message to your Twilio WhatsApp number.
2. The bot should reply with step 1 of the onboarding survey. Complete all
   10 steps.
3. Tap the magic link in the final message — you should land on `/login` with
   your phone pre-filled.
4. Enter any 6-digit OTP (live mode requires the real OTP).
5. Complete the on-screen onboarding, take a free mock test, view your result.
6. Open `/coaching/dashboard` as a partner — you should see your own lead in
   the table within ~10 seconds.

---

## File map
```
/app/
├── app/
│   ├── api/[[...path]]/route.js     Catch-all backend
│   ├── coaching/                    Partner login + B2B dashboard
│   ├── dashboard/                   Student portal (mock test, results, doubt solver, …)
│   ├── demo/                        PUBLIC zero-login showcase (Unacademy demo)
│   ├── login/                       Phone OTP
│   ├── onboarding/                  12-question wizard
│   ├── globals.css                  Forest/gold/cream theme
│   ├── layout.js                    Root metadata + providers
│   └── page.js                      Landing page
├── components/conversion/           Psychological conversion engine
├── lib/
│   ├── gemini.js                    Mock-friendly Gemini wrapper
│   ├── firebase-admin.js            Firestore admin (mock-friendly)
│   ├── twilio.js                    WhatsApp sender (mock-friendly)
│   ├── examConfig.js                Per-exam test patterns and Gemini prompts
│   ├── mockQuestionBank.js          Demo questions used in mock mode
│   ├── rankPredictor.js             Per-exam rank calibration
│   ├── intentScore.js               Coaching-readiness scoring
│   └── userStore.js                 localStorage shim (until Firebase keys)
└── .env.local.example               All required env vars
```

## Mock vs Live
Every third-party integration auto-detects whether real credentials are
configured. If `GEMINI_API_KEY === 'REPLACE_WITH_YOUR_GEMINI_API_KEY'` the app
uses mock question banks. Same for Firebase Admin (returns `{ enabled: false }`)
and Twilio (logs to console instead of sending). You can flip integrations on
one at a time.

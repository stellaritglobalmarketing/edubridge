# EduBridge India

Pan-India student exam-prep platform + J&K school AI-skills portal. Built for an Unacademy MVP demo.

## Stack
- Next.js 14 (App Router) + Tailwind + shadcn/ui
- Firebase Firestore + Firebase Auth (phone OTP)
- Twilio WhatsApp webhook
- Google Gemini (gemini-1.5-flash)
- Firebase Storage
- Deploy: Vercel

## Setup

### 1. Firebase
1. Go to https://console.firebase.google.com → Create project
2. Add Web App → copy config values to `.env.local`
3. Enable Authentication → Sign-in method → Phone
4. Enable Firestore Database
5. Enable Storage
6. Create a service account → Project settings → Service accounts → Generate new private key. Use `client_email` and `private_key` for `FIREBASE_ADMIN_*` env vars.

### 2. Gemini
1. Go to https://aistudio.google.com/app/apikey → Create API key
2. Paste it as `GEMINI_API_KEY` in `.env.local`

### 3. Twilio WhatsApp
1. Sign up at https://twilio.com → Console
2. Enable WhatsApp Sandbox (Messaging → Try it out → Send a WhatsApp message)
3. Copy Account SID and Auth Token to env vars
4. Set webhook URL: `https://<your-app>.vercel.app/api/whatsapp/webhook` (POST, x-www-form-urlencoded)

### 4. Local dev
```bash
cp .env.local.example .env.local
# fill in keys, then:
yarn install
yarn dev
```

### 5. Seed questions
Visit `POST /api/seed?secret=<SEED_SECRET>` to populate Firestore with sample questions.

### 6. Deploy to Vercel
```bash
vercel
```
Add all env vars in the Vercel dashboard.

## Demo flow (works without any keys — mock fallbacks)
1. Visit `/` (landing page)
2. Click "Start Free Mock Test" → goes to `/login`
3. Enter any 10-digit phone → any 6-digit OTP (mock mode auto-accepts)
4. Complete onboarding survey → dashboard
5. Take mock test → see rank prediction, weak-area heatmap, Unacademy recommendation
6. School portal at `/school/login`

# SevaLink: AI-Powered Real-Time + Predictive Volunteer Coordination System

SevaLink is a next-generation volunteer coordination platform built for real-time disaster response and NGO management. It leverages predictive analytics, AI vision capabilities, real-time sync, and an engaging Tinder-style swipe interface to match volunteers with urgent missions efficiently.

## 🚀 Key Features

*   **👥 Role-Based Portals:** Dedicated experiences for **Admins** (control center) and **Volunteers** (field operations).
*   **🤖 AI Vision Analysis:** Upload field photos or provide descriptions, and Claude AI instantly categorizes severity, priority, and recommends action plans.
*   **🔮 Predictive Heatmap:** An 8x8 predictive grid visualizing historic data to forecast imminent crises up to 14 days in advance.
*   **✨ Tinder-Style Matching:** Volunteers discover nearby tasks using an intuitive "Swipe Right to Accept" interface powered by Framer Motion.
*   **⚡ Real-Time Operations:** Live issue feeds and real-time database subscriptions powered by Supabase keep all layers synced.

## 🛠️ Technology Stack

*   **Framework:** Next.js 14 (App Router)
*   **Language:** TypeScript
*   **Authentication:** Clerk (with Webhooks)
*   **Database & Real-time:** Supabase (PostgreSQL)
*   **AI Integration:** Anthropic Claude API
*   **Styling:** Premium Vanilla CSS Modules with custom Dark Theme design system.
*   **Animations:** Framer Motion & native CSS keyframes.

## 🏁 Getting Started

### 1. Database Setup (Supabase)
Run the SQL script provided in this repository (`setup.sql`) inside your Supabase project's SQL Editor. This single script handles everything:
- Creation of all 7 necessary tables (`profiles`, `issues`, `tasks`, `matches`, `notifications`, `predictions`, `feedback`).
- Implementation of Row Level Security (RLS) policies.
- Activation of Real-Time publications.
- Seeding 8x8 dummy prediction data.

### 2. Authentication Setup (Clerk)
- Register your application in Clerk.
- Enable `Email` authentication.
- Go to `Webhooks` -> Add Endpoint -> Point it to your hosted `/api/webhooks/clerk` or use a tunneling service (like ngrok/localtunnel) while developing.
- Subscribe the webhook specifically to the `user.created` event.

### 3. Environment Variables
Copy `.env.local.example` to `.env.local` and populate all corresponding keys:
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
CLERK_WEBHOOK_SECRET=...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
ANTHROPIC_API_KEY=...
```

*(Note: The AI Vision API will safely fallback to a simulated smart-parse engine if `ANTHROPIC_API_KEY` is omitted).*

### 4. Run Locally
Install packages and start the Next.js development server:
```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to access the application.

## 👥 Managing Roles
Since any authenticated user defaults to the `user` role upon signup via the webhook, you must manually upgrade at least one profile to `admin` in your Supabase database to access the Command Center:
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
```

## ✨ Developed by Antigravity Agents
This application was fully architected, designed, built, and integrated autonomously by four specialized AI agents using Advanced Agentic Coding practices.

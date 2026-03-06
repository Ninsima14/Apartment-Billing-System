# 🏢 Jengo — Apartment Billing Manager

A web-based management dashboard for landlords and caretakers to track rent,
water billing, tenant records, and send SMS reminders.

---

## 🗂 Project Structure

```
jengo/
├── src/
│   ├── auth/
│   │   └── LoginScreen.jsx       # Login page (landlord & caretaker)
│   ├── components/
│   │   ├── Modal.jsx             # Reusable modal wrapper
│   │   ├── Sidebar.jsx           # Navigation sidebar
│   │   └── TopBar.jsx            # Page header with title + action button
│   ├── constants/
│   │   └── permissions.js        # Role-based access control rules
│   ├── data/
│   │   └── mockData.js           # Sample data for UI development
│   ├── lib/
│   │   └── supabase.js           # Supabase client (replace mock data here)
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Units.jsx
│   │   ├── Tenants.jsx
│   │   ├── RentBilling.jsx
│   │   ├── WaterBilling.jsx
│   │   ├── SMS.jsx
│   │   └── Reports.jsx
│   ├── styles/
│   │   └── global.css            # All shared styles, tokens, utilities
│   ├── App.jsx                   # Root component + routing logic
│   └── main.jsx                  # React entry point
├── .env.example                  # Template for environment variables
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Then open `.env` and fill in your Supabase and Africa's Talking keys (see below).

### 3. Run the development server
```bash
npm run dev
```
Open http://localhost:5173 in your browser.

---

## 🔑 Demo Login Credentials (development only)

| Role       | Email                      | Password       |
|------------|----------------------------|----------------|
| Landlord   | landlord@jengo.co.ke       | landlord123    |
| Caretaker  | caretaker@jengo.co.ke      | caretaker123   |

> **Before going live:** Replace these hardcoded users with Supabase Auth.
> See `src/lib/supabase.js` for instructions.

---

## 🛠 Third-Party Services You Need to Set Up

### 1. Supabase (Database + Auth) — FREE
- Sign up at https://supabase.com
- Create a new project
- Go to **Settings → API** to get your URL and anon key
- Create these tables in the **Table Editor**:
  - `units` — id, number, floor, type, rent, status
  - `tenants` — id, name, phone, id_number, email, unit_id, move_in_date
  - `rent_payments` — id, tenant_id, month, year, amount, date, status
  - `water_readings` — id, unit_id, month, year, amount_paid, rate, status
  - `sms_log` — id, tenant_id, message, sent_at, status

### 2. Africa's Talking (SMS) — FREE sandbox
- Sign up at https://africastalking.com
- Create an app and get your **Username** and **API Key**
- Use the **sandbox** environment for testing (free)
- Switch to **production** when ready to send real SMS (≈ KSh 1–2 per SMS)

### 3. Safaricom Daraja (M-PESA) — requires business registration
- Sign up at https://developer.safaricom.co.ke
- Sandbox is free and easy
- Live integration requires a registered **Paybill number** from Safaricom
- **Currently deferred**: M-PESA integration is on hold. Manual rent payment status (Paid/Unpaid) buttons are used instead. M-PESA will be re-enabled during scaling phase.

---

## 🏗 Build for Production
```bash
npm run build
```
Then deploy the `dist/` folder to **Vercel** (free) at https://vercel.com

---

## 📋 Role Permissions Summary

| Feature             | Landlord | Caretaker |
|---------------------|----------|-----------|
| Dashboard           | ✅        | ✅         |
| Units               | ✅        | ✅         |
| Tenants (view)      | ✅        | ✅         |
| Tenants (delete)    | ✅        | ❌         |
| Rent Billing        | ✅        | ✅         |
| Water Billing       | ✅        | ✅         |
| SMS Reminders       | ✅        | ✅         |
| Reports             | ✅        | ❌         |

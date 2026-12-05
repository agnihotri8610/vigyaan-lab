# 5-Minute Supabase Setup Guide (Real Email OTP + Live Student/Teacher Database)

Follow these exact steps once to enable real Email OTP registration and live Student/Teacher sync across devices:

1. **Create a Free Supabase Project**
   - Go to [https://supabase.com](https://supabase.com) and sign in.
   - Click **New Project**, choose a name (e.g. `vigyanlab`), set a database password, and select **Mumbai (`ap-south-1`)** region.

2. **Create Tables & Security Policies**
   - Open **SQL Editor** in the left sidebar → click **New Query**.
   - Copy and paste the entire contents of `supabase/schema.sql` and click **Run**.

3. **Enable 6-Digit Email OTP Verification**
   - Go to **Authentication → Sign In / Providers → Email**:
     - Ensure **Enable Email provider** is ON.
     - Ensure **Confirm email** is ON.
   - Go to **Authentication → Email Templates → Confirm signup**:
     - Change the email body so it clearly displays the 6-digit OTP token:
       ```html
       <h2>Verify your VigyanLab account</h2>
       <p>Your 6-digit verification OTP is: <strong>{{ .Token }}</strong></p>
       ```
     - Click **Save**.

4. **Copy Project URL & Anon Key**
   - Go to **Project Settings (gear icon) → API** (or **Data API**).
   - Copy your **Project URL** (`https://xxxxx.supabase.co`) and **anon public key**.
   - Paste them into `vigyanlab/js/config.js` (`supabaseUrl` and `supabaseAnonKey`) before uploading to GitHub — OR paste them directly on the website's **Backend Setup** panel for immediate testing.

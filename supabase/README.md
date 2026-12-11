# ক্লায়েন্ট পোর্টাল চালু করার গাইড (Supabase)

পোর্টালটা `shuvrolabs.tech/portal/`-এ আছে। ডেটাবেস, লগইন আর ফাইল রাখার কাজ করে Supabase (ফ্রি প্ল্যানেই চলবে)। নিচের ধাপগুলো একবার করলেই পোর্টাল চালু হবে। ধাপগুলো না করা পর্যন্ত পোর্টালে "sign-in is not open yet" লেখা দেখাবে, কোনো সমস্যা হবে না।

## ১. Supabase প্রজেক্ট খুলুন

1. https://supabase.com-এ অ্যাকাউন্ট খুলে **New project** চাপুন। Region হিসেবে **Singapore** বা **Mumbai** নিন (বাংলাদেশ থেকে কাছে)।
2. ডেটাবেস পাসওয়ার্ড নিরাপদ জায়গায় লিখে রাখুন।

## ২. ডেটাবেস তৈরি করুন

1. বাঁ দিকের **SQL Editor** → **New query**।
2. এই ফোল্ডারের `client_portal.sql` ফাইলের পুরো লেখা পেস্ট করে **Run** চাপুন।
3. এতে টেবিল (profiles, projects, milestones, invoices, project_files), নিরাপত্তার নিয়ম (RLS) আর ফাইল রাখার private bucket তৈরি হবে। আবার চালালেও ক্ষতি নেই।

## ৩. লগইন সেটিংস

**Authentication → Sign In / Providers**:
- Email চালু রাখুন।
- **Allow new users to sign up বন্ধ করুন।** পোর্টাল শুধু আমন্ত্রণে চলে, অচেনা কেউ অ্যাকাউন্ট খুলতে পারবে না।

**Authentication → URL Configuration**:
- Site URL: `https://www.shuvrolabs.tech`
- Redirect URLs-এ যোগ করুন:
  - `https://www.shuvrolabs.tech/portal/activate/`
  - `https://www.shuvrolabs.tech/portal/activate/?mode=reset`
  - `https://www.shuvrolabs.tech/portal/dashboard/`

**Authentication → Emails → Invite user** টেমপ্লেটে লিংক যেন `{{ .ConfirmationURL }}` থাকে (ডিফল্টেই থাকে)।

## ৪. সাইটে কী (key) বসান

**Project Settings → API** থেকে দুটো জিনিস কপি করুন:
- Project URL (যেমন `https://abcd1234.supabase.co`)
- **anon public** key

`shuvrolabs-site/portal/portal-config.js` ফাইলে `supabaseUrl` আর `supabaseAnonKey`-তে বসিয়ে commit করুন।

> **service_role key কখনো সাইটে বা GitHub-এ দেবেন না।** anon key পাবলিক থাকার জন্যই বানানো; প্রতিটা ক্লায়েন্ট কী দেখবে তা ঠিক করে ডেটাবেসের নিয়ম (RLS)।

## ৫. নতুন ক্লায়েন্ট যোগ করা

1. **Authentication → Users → Add user → Send invitation**-এ ক্লায়েন্টের ইমেইল দিন। ইমেইলের লিংক সাইটের হোমপেজে এলেও সাইট নিজে থেকে তাকে `/portal/activate/`-এ পাঠিয়ে দেবে।
2. ক্লায়েন্ট ইমেইলের লিংক খুলে নাম, মোবাইল আর পাসওয়ার্ড দিলে অ্যাকাউন্ট চালু হবে।
3. তারপর **Table Editor**-এ প্রজেক্ট যোগ করুন, অথবা `client_portal.sql`-এর শেষে দেওয়া উদাহরণ ব্লকটা ইমেইল বদলে চালান:
   - `projects`: `client_id` = ক্লায়েন্টের user id (Users পাতায় পাবেন), নাম, ওয়েবসাইট, status
   - `milestones`: ধাপগুলো, `status` = `done` / `current` / `todo`
   - `invoices`: নম্বর, টাকার পরিমাণ, `status` = `paid` / `due` / `overdue`; চাইলে `pay_url`-এ পেমেন্ট লিংক
   - "Waiting on you" কার্ড দেখাতে `projects.client_action_title` পূরণ করুন, লুকাতে ফাঁকা রাখুন
4. ফাইল দিতে **Storage → project-files**-এ `<client user id>/<project id>/` ফোল্ডারে আপলোড করুন। ফাইলটা নিজে থেকেই ক্লায়েন্টের তালিকায় চলে আসবে।

## ৬. Google দিয়ে লগইন (ঐচ্ছিক)

Supabase-এ Google provider চালু করার পর `portal-config.js`-এ `googleSignIn: true` করুন। Google লগইনও শুধু আমন্ত্রিত ইমেইলে কাজ করবে, কারণ sign up বন্ধ।

## নিরাপত্তা এক নজরে

- ক্লায়েন্ট শুধু নিজের প্রজেক্ট, ধাপ, ইনভয়েস আর ফাইল **পড়তে** পারে; নিজের প্রোফাইল বদলাতে আর নিজের প্রজেক্টে ফাইল আপলোড করতে পারে।
- প্রজেক্ট, ইনভয়েস বদলানো শুধু আপনি Supabase ড্যাশবোর্ড থেকে করবেন।
- ফাইলের bucket private; ডাউনলোড লিংক ৬০ সেকেন্ড পর বাতিল হয়।
- পোর্টালের পেজগুলো `noindex`, Google-এ আসবে না।

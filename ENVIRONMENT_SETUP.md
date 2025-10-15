# Environment Setup Guide for VaweLMS

This guide explains how to set up your environment variables to fix the analytics error on Windows.

## Problem: Analytics API Fails on Windows

If you're seeing this error when opening the Super Admin dashboard:
```
Failed to fetch analytics data
```

This is likely due to Firebase Admin SDK having OpenSSL compatibility issues on Windows.

## Solution: Use Environment Variables for Fallback

Create a `.env.local` file in the root of your project with the following variables:

### Required Variables

```env
# Firebase Configuration (Client-side)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123def456

# Razorpay Configuration
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret_here

# Admin Email Allowlist (IMPORTANT for Windows)
# Add your admin/superadmin email addresses separated by commas
ADMIN_EMAIL_ALLOWLIST=admin@gmail.com,youradmin@example.com
SUPERADMIN_EMAIL_ALLOWLIST=superadmin@gmail.com,yoursuperadmin@example.com

# Environment
NODE_ENV=development
```

## How the Fallback Works

### 1. **Admin Authentication Fallback**
When Firebase Admin SDK fails to read from Firestore (due to OpenSSL issues):
- The system checks if the logged-in user's email is in `ADMIN_EMAIL_ALLOWLIST`
- If it is, the user is granted admin access
- If `NODE_ENV=development`, it allows admin access automatically

### 2. **SuperAdmin Authentication Fallback**
For analytics and sensitive operations:
- The system checks `SUPERADMIN_EMAIL_ALLOWLIST` first
- If not set, falls back to `ADMIN_EMAIL_ALLOWLIST`
- If user's email matches, they get superadmin access

### 3. **Analytics Data Fallback**
If the analytics API still fails:
- The dashboard automatically loads basic data from client-side Firestore
- Shows: Total Students, New Joiners, Revenue, Pending Payments
- Works even without Admin SDK access

## Setup Steps

### Step 1: Create `.env.local` file

Create a file named `.env.local` in the root directory:

```bash
# Windows Command Prompt
copy nul .env.local

# Windows PowerShell
New-Item .env.local

# Git Bash / WSL
touch .env.local
```

### Step 2: Add Your Email to Allowlist

**IMPORTANT:** Add your actual superadmin email address!

```env
# Example: If you log in as admin@vaweinstitute.com
SUPERADMIN_EMAIL_ALLOWLIST=admin@vaweinstitute.com

# Multiple emails (no spaces around commas)
SUPERADMIN_EMAIL_ALLOWLIST=admin@vaweinstitute.com,owner@vaweinstitute.com
```

### Step 3: Restart Development Server

After updating `.env.local`:

```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

## Verification

After setup, you should see these console messages when accessing the Super Admin dashboard:

```
🔐 Starting superadmin authentication check...
🔍 Verifying Firebase token...
✅ Super admin token verified for user: your-email@example.com
🔍 Checking user role in Firestore...
⚠️ Firestore role check failed due to OpenSSL. Allowing your-email@example.com as superadmin via allowlist.
✅ Super admin access granted to: your-email@example.com
```

If analytics API fails, you'll see:
```
⚠️ Analytics API failed, loading basic data from Firestore: API returned status 500
✅ Loaded basic analytics data from Firestore
```

## Troubleshooting

### Issue: Still getting authentication errors

**Solution:** Make sure your email in `.env.local` exactly matches your login email:

```env
# Check your login email in Firebase Console > Authentication
# Then use the EXACT same email here
SUPERADMIN_EMAIL_ALLOWLIST=exact-email-from-firebase@example.com
```

### Issue: Analytics still not loading

**Check:**
1. Your email is in the allowlist
2. You restarted the dev server after adding env variables
3. You're in development mode (`NODE_ENV=development`)
4. Console shows the OpenSSL fallback message

**Workaround:** The dashboard will automatically fall back to client-side data from Firestore, showing:
- Total Students count
- New Joiners (last 30 days)
- Total Revenue
- Pending Payments

### Issue: "User not found in system"

This means your user exists in Firebase Auth but not in the `users` collection.

**Solution:** Create a user document manually in Firestore:
1. Go to Firebase Console > Firestore Database
2. Go to `users` collection
3. Add a document with ID = your Firebase Auth UID
4. Add fields:
   ```json
   {
     "email": "your-email@example.com",
     "role": "superadmin",
     "createdAt": [current timestamp]
   }
   ```

## Production Deployment

For production (Vercel, etc.):

1. Add environment variables in your hosting dashboard
2. Use `ADMIN_EMAIL_ALLOWLIST` only for known admin emails
3. Make sure Firebase Admin SDK credentials are properly configured
4. Consider using Firebase Admin SDK properly (requires proper SSL certificates)

## Security Note

⚠️ **IMPORTANT:** 
- Never commit `.env.local` to Git
- Keep your admin emails private
- In production, rely on Firebase Admin SDK properly configured
- The allowlist is a **development workaround** for Windows OpenSSL issues

## Related Files

- `lib/apiAuth.js` - Authentication middleware with fallback
- `app/api/admin/analytics/route.js` - Analytics API endpoint
- `app/dashboard/page.jsx` - Dashboard with fallback data loading
- `lib/firebaseAdmin.js` - Firebase Admin SDK initialization

## Support

If you still face issues, check:
1. Browser console for detailed error messages
2. Terminal/server logs for authentication flow
3. Firebase Console > Authentication for user status
4. Firestore Console for user document in `users` collection


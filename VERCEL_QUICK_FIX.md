# ⚡ Quick Fix for Vercel 401 Errors

## 🔴 **Problem**
```
❌ api/enquiries:1  Failed to load resource: the server responded with a status of 401
❌ api/demo-sessions:1  Failed to load resource: the server responded with a status of 401
```

## ✅ **Solution in 3 Steps**

### **Step 1: Get Your Firebase Service Account Credentials**

1. Go to https://console.firebase.google.com/
2. Select your project
3. Click ⚙️ **Settings** → **Service Accounts**
4. Click **"Generate New Private Key"**
5. Click **"Generate Key"** (downloads a JSON file)

### **Step 2: Add to Vercel (Choose One Method)**

#### **Method A: Via Vercel Dashboard** (Easiest)

1. Go to https://vercel.com/dashboard
2. Select your VaweLMS project
3. Go to **Settings** → **Environment Variables**
4. Click **"Add New"** for each variable:

**Variable 1:**
```
Name: FIREBASE_PROJECT_ID
Value: [Copy from JSON: "project_id"]
✓ Production  ✓ Preview  ✓ Development
```

**Variable 2:**
```
Name: FIREBASE_CLIENT_EMAIL
Value: [Copy from JSON: "client_email"]
✓ Production  ✓ Preview  ✓ Development
```

**Variable 3:**
```
Name: FIREBASE_PRIVATE_KEY
Value: [Copy from JSON: "private_key" - INCLUDING the quotes and \n]
✓ Production  ✓ Preview  ✓ Development
```

⚠️ **CRITICAL**: For FIREBASE_PRIVATE_KEY:
- Include the opening and closing quotes: `"`
- Keep the `\n` characters (don't remove them!)
- Should look like: `"-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"`

#### **Method B: Via Vercel CLI** (Advanced)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link project
vercel link

# Add variables (paste values when prompted)
vercel env add FIREBASE_PROJECT_ID
vercel env add FIREBASE_CLIENT_EMAIL
vercel env add FIREBASE_PRIVATE_KEY

# For each, select: Production, Preview, Development
```

### **Step 3: Redeploy**

**Via Dashboard:**
- Go to **Deployments** tab
- Click ⋮ on latest deployment
- Click **"Redeploy"**

**Via CLI:**
```bash
vercel --prod
```

---

## 🎯 **How to Get Each Value from JSON**

Your downloaded JSON looks like this:
```json
{
  "type": "service_account",
  "project_id": "vawetechnology",           ← Copy this
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN...",           ← Copy this (with quotes and \n)
  "client_email": "firebase-admin@...",     ← Copy this
  ...
}
```

**Copy exactly:**
- `project_id` → FIREBASE_PROJECT_ID
- `client_email` → FIREBASE_CLIENT_EMAIL
- `private_key` → FIREBASE_PRIVATE_KEY (**with the quotes!**)

---

## ✅ **Verify It Works**

After redeployment, check your Vercel function logs:

**Good output:**
```
🔐 Initializing Firebase Admin with environment variables
✅ Firebase Admin initialized successfully
```

**Bad output:**
```
❌ Failed to initialize Firebase Admin
```
→ If you see this, double-check your environment variables

---

## 🐛 **Still Not Working?**

### **Common Issues:**

**Issue 1: "Invalid private key"**
- Solution: Make sure FIREBASE_PRIVATE_KEY includes the quotes and \n
- Example: `"-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"`

**Issue 2: "Project not found"**
- Solution: FIREBASE_PROJECT_ID must match your Firebase project ID exactly

**Issue 3: "Client email invalid"**
- Solution: Use the full email: `firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com`

**Issue 4: Variables not updating**
- Solution: After changing env vars, you MUST redeploy for them to take effect

---

## 📋 **Checklist**

Before opening your app:
- [ ] Downloaded service account JSON from Firebase
- [ ] Added FIREBASE_PROJECT_ID to Vercel
- [ ] Added FIREBASE_CLIENT_EMAIL to Vercel
- [ ] Added FIREBASE_PRIVATE_KEY to Vercel (**with quotes and \n**)
- [ ] Selected Production, Preview, Development for all vars
- [ ] Clicked Save
- [ ] Redeployed the project
- [ ] Checked function logs for success message
- [ ] Tested the app - no more 401 errors!

---

## 🎉 **Success Indicators**

You'll know it's working when:
- ✅ No 401 errors in browser console
- ✅ `/api/enquiries` loads successfully
- ✅ `/api/demo-sessions` loads successfully  
- ✅ Admin dashboard shows data
- ✅ All admin features work

---

**Total Time: 5 minutes** ⏱️

**Your app will be fully functional on Vercel!** 🚀


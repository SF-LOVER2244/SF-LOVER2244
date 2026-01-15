# Firebase Setup Guide for Cosmic Cosmos

This guide will walk you through setting up a Firebase project and connecting it to this application.

## Step 1: Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **"Add project"** and follow the prompts to create a new project (e.g., "Cosmic Cosmos").
3. Once created, click the **Web (</>) icon** on the Project Overview page to register a web app.
4. Name your app (e.g., "Cosmic Web App") and click **"Register app"**.

## Step 2: Get Configuration Keys
1. You have already provided the keys for project **luxethread-2d156**.
2. I have created a file called `firebase-config.env` with these values.
3. **Action Required**: Copy the contents of `firebase-config.env` into your `.env` file:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSyAEOMPpDygbItLGcPXIAEPg9aI2W6t4Xdw
   VITE_FIREBASE_AUTH_DOMAIN=luxethread-2d156.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=luxethread-2d156
   VITE_FIREBASE_STORAGE_BUCKET=luxethread-2d156.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=369168088166
   VITE_FIREBASE_APP_ID=1:369168088166:web:1d8422a0acbc4d518781a7
   VITE_FIREBASE_MEASUREMENT_ID=G-PJ3LRS0K4H
   ```

   *If you already have a `.env` file, just update the keys. If not, rename `.env.example` to `.env` and fill it in.*

## Step 3: Enable Authentication
1. In the Firebase left sidebar, click **Build > Authentication**.
2. Click **Get Started**.
3. Go to the **Sign-in method** tab.
4. Enable **Email/Password**.
5. Enable **Google** (you'll need to select a support email).

## Step 4: Setup Cloud Firestore (Database)
1. Click **Build > Firestore Database**.
2. Click **Create database**.
3. Choose a location and start in **Test mode** (for initial development).
4. Click **Create**.

## Step 5: Setup Firebase Storage
1. Click **Build > Storage**.
2. Click **Get Started**.
3. Start in **Test mode** and follow the prompts.
4. Click **Done**.

## Step 6: Database Collections & Security
The app expects the following collections:
- `user_profiles`: Stores user data (name, email, role).
- `products`: Stores product information.

### Firestore Rules (Recommended for start)
You can paste these into the **Rules** tab of Firestore:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /user_profiles/{userId} {
      allow read, write: if request.auth != null;
    }
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Step 7: Restart the App
Once you've updated the `.env` file, restart your development server:
```bash
npm run dev
```

## Step 8: Hosting & Deployment
I have pre-configured `firebase.json` with your site ID: `luxethread-2d156-b83c8`.

When you are ready to deploy your app, run:
```bash
npm run build
firebase deploy
```

Or you can use your specific command as you mentioned:
```bash
firebase deploy --only hosting:luxethread-2d156-b83c8
```



# Firebase Setup Guide

This guide will walk you through setting up Firebase for your D&D Adventure Manager application.

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com)
2. Click "Add project" or "Create a project"
3. Enter a project name (e.g., "dnd-adventure-manager")
4. Follow the setup wizard (you can disable Google Analytics if you don't need it)
5. Click "Create Project"

## Step 2: Register Your Web App

1. In your Firebase project dashboard, click the web icon (</>) to add a web app
2. Register your app with a nickname (e.g., "D&D Adventure Web")
3. Don't check "Firebase Hosting" for now
4. Click "Register app"
5. Copy the Firebase configuration object (you'll need this in Step 6)

## Step 3: Enable Authentication

1. In the Firebase Console, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Click on the "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

### Create Your First Admin User

1. Go to the "Users" tab in Authentication
2. Click "Add user"
3. Enter your admin email and password
4. Click "Add user"

## Step 4: Create Firestore Database

1. In the Firebase Console, go to "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" (we'll add security rules later)
4. Select your preferred Cloud Firestore location
5. Click "Enable"

## Step 5: Enable Firebase Storage

1. In the Firebase Console, go to "Storage" in the left sidebar
2. Click "Get started"
3. Choose "Start in test mode"
4. Click "Next" and then "Done"

## Step 6: Configure Your Application

1. Open the file `dnd-adventure/src/environments/environment.ts`
2. Replace the empty Firebase configuration with your project's config:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  }
};
```

3. Do the same for `dnd-adventure/src/environments/environment.prod.ts`, but set `production: true`

## Step 7: Set Up Firestore Security Rules

1. In the Firebase Console, go to "Firestore Database"
2. Click on the "Rules" tab
3. Replace the rules with the following (allows public read, admin-only write):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    
    match /{document=**} {
      allow read: if true;
      allow write: if isAuthenticated();
    }
  }
}
```

4. Click "Publish"

## Step 8: Set Up Storage Security Rules

1. In the Firebase Console, go to "Storage"
2. Click on the "Rules" tab
3. Replace the rules with:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

4. Click "Publish"

## Step 9: Test Your Setup

1. Restart your Angular development server (it should restart automatically)
2. Navigate to the login page
3. Log in with the admin credentials you created in Step 3
4. You should now be able to create and manage content!

## Troubleshooting

### Can't log in
- Verify your Firebase config is correct in `environment.ts`
- Check that you created a user in the Authentication section
- Check the browser console for error messages

### Can't save data
- Make sure Firestore security rules allow authenticated writes
- Verify you're logged in as an admin
- Check the browser console for permission errors

### Images won't upload
- Verify Storage is enabled
- Check Storage security rules
- Ensure you're authenticated

## Production Deployment

When deploying to production:
1. Update `environment.prod.ts` with your Firebase config
2. Update Firestore rules to be more restrictive if needed
3. Consider setting up Firebase Hosting for easy deployment

# D&D Adventure Manager

A comprehensive web application for managing your Dungeons & Dragons campaigns with style! Built with Angular and Firebase, featuring a book-like interface with all the tools you need to run an epic adventure.

## ✨ Features

### Content Management
- **Chapters**: Organize your adventure into chapters with flexible content blocks
- **Characters & NPCs**: Track player characters and NPCs with detailed stat blocks and images
- **Locations**: Create a living world with location descriptions and image galleries
- **Index Cards**: Keep track of quests, items, and plot points with categorized cards
- **Data Tables**: Build custom reference tables for loot, encounters, and more

### Core Functionality
- **Admin Authentication**: Secure login for content creators
- **Public Viewing**: Anyone can view your campaign without logging in
- **Global Search**: Find any content across all categories quickly
- **D&D Themed UI**: Beautiful interface inspired by classic D&D books
- **Real-time Updates**: Firebase integration keeps everything in sync

## 🚀 Getting Started

### Prerequisites
- A Firebase account (free tier works great!)
- Basic understanding of Firebase Console

### Step 1: Firebase Setup

The application needs Firebase credentials to work. Follow these steps:

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Click "Add project" and follow the wizard
   - Name it something like "dnd-adventure-manager"

2. **Enable Required Services**
   - **Authentication**: Enable Email/Password sign-in
   - **Firestore Database**: Create a database in test mode
   - **Storage**: Enable for image uploads

3. **Get Your Configuration**
   - In Firebase Console, click the web icon (</>) to add a web app
   - Copy the Firebase configuration object

4. **Update Environment Files**
   - Open `src/environments/environment.ts`
   - Replace the empty Firebase config with your credentials:
   ```typescript
   export const environment = {
     production: false,
     firebase: {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_PROJECT.firebaseapp.com",
       projectId: "YOUR_PROJECT_ID",
       storageBucket: "YOUR_PROJECT.appspot.com",
       messagingSenderId: "YOUR_SENDER_ID",
       appId: "YOUR_APP_ID"
     }
   };
   ```
   - Do the same for `src/environments/environment.prod.ts` (set production: true)

5. **Create Your Admin User**
   - In Firebase Console → Authentication → Users
   - Click "Add user"
   - Enter your admin email and password

6. **Set Security Rules**
   - See `FIREBASE_SETUP.md` for detailed security rules
   - These allow public reading but require authentication for editing

**Detailed instructions available in [`FIREBASE_SETUP.md`](./FIREBASE_SETUP.md)**

### Step 2: Run the Application

Once Firebase is configured, the app will automatically reload and you're ready to go!

1. Click the **Login** button in the top right
2. Log in with your admin credentials
3. Start creating your adventure!

## 📖 How to Use

### Creating Content

When logged in as admin, you'll see **Add** buttons on each page:

- **Chapters**: Click "Add Chapter" to create a new chapter of your adventure
- **Characters**: Add PCs and NPCs with full stat blocks
- **Locations**: Build your world with location details and images
- **Index Cards**: Track important information with categorized cards
- **Data Tables**: Create custom reference tables

### Viewing Content

- Use the **sidebar navigation** to browse different sections
- Click on any card to view details (list view for now)
- Use the **search bar** in the top toolbar to find anything quickly
- All content is publicly viewable, even without logging in

### Admin Features

When logged in, you'll see:
- Edit and Delete buttons on all content
- Admin icon in the top right corner
- Ability to create new content

## 🎨 D&D Themed Interface

The app features a custom theme inspired by classic D&D books:
- Parchment-style backgrounds
- Gold and brown color scheme
- Fantasy-themed icons
- Book-like navigation

## 🔒 Security

- Only authenticated admins can create, edit, or delete content
- Public users can view everything in read-only mode
- Firebase security rules enforce permissions at the database level
- Admin credentials are managed through Firebase Authentication

## 📁 Project Structure

```
src/
├── app/
│   ├── components/         # UI components
│   │   ├── auth/          # Login system
│   │   ├── layout/        # Main navigation layout
│   │   ├── chapters/      # Chapter management
│   │   ├── characters/    # Character management
│   │   ├── locations/     # Location management
│   │   ├── index-cards/   # Index card system
│   │   └── data-tables/   # Data table management
│   ├── models/            # TypeScript data models
│   ├── services/          # Firebase & business logic
│   └── environments/      # Firebase configuration
```

## 🛠️ Technical Details

- **Frontend**: Angular 20 with standalone components
- **UI Framework**: Angular Material
- **Backend**: Firebase (Firestore, Auth, Storage)
- **Rich Text**: Quill Editor (ready for content blocks)
- **Styling**: SCSS with custom D&D theming

## 🚧 Future Enhancements

The MVP is ready to use! Future improvements could include:
- Rich text editor for chapter content blocks
- Detail view pages for each content type
- Image upload functionality for characters and locations
- Edit forms for all content types
- Drag-and-drop content organization
- Export to PDF
- Collaborative editing features

## 📝 License

This project is open source and available for your D&D adventures!

## 🎲 Roll for Initiative!

Your adventure management system is ready to go. Create amazing campaigns, track epic characters, and build unforgettable worlds!

---

**Need help?** Check out `FIREBASE_SETUP.md` for detailed Firebase configuration instructions.

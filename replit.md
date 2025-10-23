# D&D Adventure Manager

## Overview
A comprehensive web application for managing Dungeons & Dragons adventure campaigns, built with Angular and Firebase. The app features a D&D book-styled interface with chapter organization, character databases, location tracking, index cards for important information, and data tables—all with admin-controlled editing capabilities.

## Project Status
**Current State**: Core application structure implemented with working navigation and view components.

## Recent Changes
- 2025-10-14: Initial project setup with Angular 17, Angular Material, and Firebase integration
- Implemented core CRUD services for all content types (chapters, characters, locations, index cards, data tables)
- Created main layout with D&D themed navigation sidebar
- Built list view components for all content types
- Configured Firebase Authentication, Firestore, and Storage services
- Set up admin-only authentication flow with public read access

## User Preferences
None specified yet.

## Project Architecture

### Technology Stack
- **Frontend**: Angular 17 (standalone components)
- **UI Framework**: Angular Material
- **Backend**: Firebase (Firestore, Authentication, Storage)
- **Rich Text**: Quill Editor (ngx-quill)
- **Styling**: SCSS with custom D&D theming

### Directory Structure
```
src/
├── app/
│   ├── components/
│   │   ├── auth/          # Login component
│   │   ├── layout/        # Main layout with sidebar
│   │   ├── home/          # Home page
│   │   ├── chapters/      # Chapter management
│   │   ├── characters/    # Character & NPC management
│   │   ├── locations/     # Location management
│   │   ├── index-cards/   # Index cards
│   │   └── data-tables/   # Data tables
│   ├── models/            # TypeScript interfaces
│   ├── services/          # Firebase and business logic services
│   └── environments/      # Firebase configuration
```

### Key Features Implemented
- Firebase Authentication (admin login)
- Firestore CRUD operations for all content types
- Role-based access (admin can edit, public can view)
- D&D themed UI with sidebar navigation
- Search service for cross-content search
- Image upload service (Firebase Storage)

### Models/Data Structure
- **Chapter**: Hierarchical content with content blocks (text, images, tables)
- **Character**: PC/NPC profiles with stats, images, descriptions
- **Location**: Places with images, maps, inhabitants, secrets
- **IndexCard**: Categorized notes for quests, items, plots
- **DataTable**: Configurable tables with sortable columns

## Firebase Setup Required

The application requires Firebase configuration. You need to:

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Authentication (Email/Password provider)
3. Create a Firestore database
4. Enable Firebase Storage
5. Copy your Firebase config to `src/environments/environment.ts` and `environment.prod.ts`

See FIREBASE_SETUP.md for detailed instructions.

## Next Steps
1. User needs to configure Firebase credentials
2. Implement edit/create forms for all content types
3. Add rich text editor integration for chapter content
4. Implement image upload functionality
5. Add Firestore security rules
6. Enhance D&D theming with custom fonts and textures
7. Add search results page
8. Implement detailed view pages for each content type

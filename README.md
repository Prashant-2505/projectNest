# ProjectNest

ProjectNest is a centralized team workspace for organizing group projects, delegating tasks, reviewing deliverables, managing team access, and chatting in real time.

## Key Features

- **Landing & Role-Based Auth**: Email/password and Google Sign-In (Firebase) with JWT httpOnly cookie sessions for both **Team Leaders** and **Team Members**, plus pre-filled demo access (`/dummyPage`).
- **Projects Dashboard**: Searchable card grid showing progress bars, task completion counts, team size, technology tags, and one-click Project ID copying.
- **Project Overview**: KPI metrics (completion %, active tasks, pending reviews, team size), brief, tech stack, reference link, recent tasks preview, invite box, and confirmed project deletion.
- **Task Board & List View**: Switch between Kanban Board (`In Progress`, `In Review`, `Completed`) and sortable List views, filter by status/priority/search, overdue deadline alerts, leader feedback comments, revision requests, and approval workflows.
- **Team Directory & Access Control**: Invite collaborators by sharing a 24-character Project ID, receive real-time join requests via Socket.IO, approve or decline requests, remove members, and launch direct messages.
- **Real-Time Chat**: Direct messaging powered by Socket.IO and MongoDB with timestamps, message deduplication, and empty states.
- **Meeting Hub**: Generate instant browser-based video rooms or schedule team syncs with unique shareable links per project.
- **Profile Management**: Update display name and avatar URL with live initials fallback.

## Environment Variables

Create a `.env.local` file in the repository root:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_web_api_key
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm start
```

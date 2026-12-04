# Exam App

Exam App is a full-featured exam and diploma management platform built with Next.js. It provides student-facing exam flows, account management, and an admin dashboard for creating and maintaining diplomas, exams, and audit records.

## Features

### Students
- Browse and search available diplomas
- View diploma-specific exams
- Start timed exams and answer multiple-choice questions
- Submit exams and review results
- Manage profile details, email, and password
- Delete an account
- Reset and recover account passwords

### Administrators
- Create, edit, view, and manage diplomas
- Create, edit, publish, and manage exams
- Create and edit exam questions
- Upload and download diploma or exam files
- Review audit logs
- Protect immutable records from edits or deletion

### Authentication
- Credential-based login with NextAuth
- Registration with email verification and OTP
- Forgot-password and reset-password flows
- Protected routes for authenticated users and admin areas

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **UI:** React 19, Tailwind CSS 4
- **Authentication:** NextAuth
- **Data Fetching:** TanStack Query and Axios
- **Forms:** React Hook Form and Zod
- **UI Components:** Base UI and Lucide React
- **Notifications:** Sonner

## Project Structure

```text
src/
├── app/                    # Next.js routes and layouts
│   ├── (auth)/             # Login and password flows
│   ├── (dashboard)/        # Student diploma and exam pages
│   ├── admin/              # Admin management pages
│   └── api/                # Server-side proxy/API routes
├── features/
│   ├── auth/               # Authentication forms and API actions
│   ├── dashboard/
│   │   ├── account/        # Profile and account settings
│   │   ├── diplomas/       # Diploma browsing
│   │   └── exams/          # Exam-taking flow
│   └── admin/              # Diploma, exam, and audit administration
├── shared/
│   ├── components/         # Shared layouts and UI components
│   ├── context/            # Global providers
│   ├── hooks/             # Reusable hooks
│   └── lib/               # Shared utilities
└── auth.ts                 # NextAuth configuration
```

## Prerequisites

- Node.js 20 or newer
- npm
- A compatible exam API backend

## Getting Started

1. Clone the repository:

   ```bash
   git clone https://github.com/Mennaahmed04/exam-app-project.git
   cd exam-app-project
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=replace-with-a-long-random-secret
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The root URL redirects authenticated users to `/diplomas` and unauthenticated users to `/login`.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the backend API used for authentication and exam data |
| `NEXTAUTH_URL` | Yes | Public URL of this Next.js application |
| `NEXTAUTH_SECRET` | Yes | Secret used to encrypt and sign NextAuth session data |

`NEXTAUTH_SECRET` can be generated with:

```bash
npx auth secret
```

Do not commit `.env.local` or expose private secrets through `NEXT_PUBLIC_*` variables.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Backend API

The application communicates with a REST API through `NEXT_PUBLIC_API_URL`. The main integration areas include:

- `/auth/*` for login, registration, OTP verification, and password recovery
- `/users/*` for profiles and account operations
- `/diplomas` and `/diplomas/:id` for diploma data
- `/exams` and `/exams/:id` for exams and questions
- `/submissions` for submitting exam answers
- `/admin/audit-logs` for audit records

Exact request and response requirements are defined in the API modules under `src/features/` and the server routes under `src/app/api/`.

## Main Routes

| Route | Description |
| --- | --- |
| `/login` | Sign in |
| `/register` | Create an account |
| `/forget-password` | Request a password reset |
| `/reset-password` | Set a new password |
| `/diplomas` | Browse diplomas |
| `/diplomas/:id` | View exams for a diploma |
| `/exams/:id` | Take an exam |
| `/account-setting` | Manage account settings |
| `/admin/diploma` | Manage diplomas |
| `/admin/exam` | Manage exams |
| `/admin/audit-log` | View audit logs |

## Production Build

Build the application and run it locally:

```bash
npm run build
npm run start
```

The frontend can be deployed to any platform that supports Next.js, such as Vercel. Configure the environment variables in the hosting platform and point `NEXT_PUBLIC_API_URL` to the deployed backend.

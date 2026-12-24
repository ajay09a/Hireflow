# HireFlow — Recruitment Management Platform

HireFlow is a full-stack recruitment management platform that connects candidates with recruiters and streamlines the hiring process, from job posting to application tracking.

## Live Demo

- **Website:** [HireFlow](https://hireflow-sable.vercel.app/)
- **Backend API:** [HireFlow API](https://hireflow-api-oz5l.onrender.com/)
- **API Documentation:** [Swagger UI](https://hireflow-api-oz5l.onrender.com/api-docs)

## Features

### Candidates

- Account registration and secure authentication
- Job search, filtering and pagination
- Job details and application submission
- Resume links and cover letters
- Application status tracking
- Personal dashboard

### Recruiters

- Recruiter dashboard
- Create, edit, close and reopen job listings
- View and manage applicants
- Review resumes and cover letters
- Update application statuses

### Authentication and Security

- JWT-based access tokens
- Refresh token rotation with a bounded grace period
- HTTP-only refresh token cookies
- SHA-256 hashed refresh tokens
- Role-based access control
- Password hashing using bcrypt
- Request validation using Zod
- API rate limiting
- Helmet security headers
- Restricted database network access

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| Validation | Zod |
| Testing | Vitest, Supertest, MongoDB Memory Server |
| API Documentation | Swagger, OpenAPI |
| Deployment | Vercel, Render, MongoDB Atlas |
| Version Control | Git, GitHub |

## Screenshots

### Homepage
![Homepage](docs/screenshots/homepage.png)

### Job Listings
![Job Listings](docs/screenshots/jobs.png)

### Job Details
![Job Details](docs/screenshots/job-details.png)

### Candidate Dashboard
![Candidate Dashboard](docs/screenshots/candidate-dashboard.png)

### Recruiter Dashboard
![Recruiter Dashboard](docs/screenshots/recruiter-dashboard.png)

### Applicant Management
![Applicant Management](docs/screenshots/applicants.png)

### Swagger API Documentation
![Swagger Documentation](docs/screenshots/swagger.png)

## Project Structure

```text
hireflow/
├── client/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   └── types/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validations/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Authentication Flow

1. The user logs in with valid credentials.
2. The server issues a short-lived JWT access token and an HTTP-only refresh token cookie.
3. The frontend stores the access token in memory.
4. Protected API requests include the access token in the Authorization header.
5. Expired access tokens are renewed through the refresh endpoint.
6. Refresh tokens are rotated securely, with a short grace period to handle concurrent and interrupted requests.
7. Logout invalidates the refresh session and clears the authentication cookie.

## API Documentation

Interactive API documentation is available through Swagger UI.

| Module | Functionality |
|---|---|
| Authentication | Registration, login, refresh, logout |
| Users | Profile and role-based access |
| Jobs | Search, create, update and manage listings |
| Applications | Submit, track and manage applications |

[Explore the API documentation](https://hireflow-api-oz5l.onrender.com/api-docs)

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- MongoDB instance or MongoDB Atlas account

### Backend Setup

```bash
cd server
npm ci
cp .env.example .env
```

Configure the environment variables in `.env` with your own database connection string and authentication secrets.

```bash
npm run dev
```

The backend runs at `http://localhost:5001`.

### Frontend Setup

Open a separate terminal:

```bash
cd client
npm ci
cp .env.example .env.local
npm run dev
```

The frontend runs at `http://localhost:3000`.

### Environment Variables

Refer to the `.env.example` files in the client and server directories.

## Automated Testing

The backend includes 39 automated API integration tests covering:

- User registration and login
- Authentication and authorization
- Job management
- Application management
- Session restoration and logout
- Concurrent refresh requests
- Refresh token rotation and recovery

Tests use an isolated in-memory MongoDB instance.

```bash
cd server
npm test
```

### Type Checking and Build

```bash
npm run typecheck
npm run build
```

## Deployment Architecture

```mermaid
flowchart LR
    A[Browser] -->|HTTPS| B[Vercel - Next.js]
    B -->|API Proxy| C[Render - Express]
    C --> D[(MongoDB Atlas)]
```

The frontend and backend are deployed independently using GitHub-integrated hosting.

## Known Limitations and Future Improvements

- Free-tier backend hosting may introduce cold-start delays.
- Rate limiting currently uses an in-memory store and requires additional trusted-proxy configuration for accurate per-client limits.
- Recruiter accounts are provisioned manually.
- Resumes are submitted through external URLs rather than direct file uploads.
- Refresh token recovery is limited to a short grace period.
- Automated frontend end-to-end testing is a future improvement.

## Author

**Ajay Kalonia**

Built as a full-stack engineering portfolio project to demonstrate application architecture, authentication, REST API development, database design, automated testing and cloud deployment.
<<<<<<< HEAD
# CampusMind AI

CampusMind AI is an extensible, multi-agent AI platform designed for educational institutions. It provides a centralized interface for managing campus information and working with specialized AI agents for departmental and administrative tasks.

Administrators can create and configure custom agents through the application rather than changing the application source code. The chat workflow uses a locally hosted large language model through **Ollama**.

## Key Features

- **Multi-agent workspace** – access specialized agents for student, faculty, course, attendance, and analytics-related tasks.
- **Custom Agent Builder** – define an agent's name, purpose, instructions, capabilities, and custom operations through the UI.
- **Local LLM integration** – send agent queries to an Ollama model running locally.
- **Campus data management** – work with student, faculty, course, and attendance records.
- **Analytics and visualizations** – view campus information and request data summaries or charts.
- **Audit logs** – review recorded system activities.
- **Persistent storage** – use MySQL with Prisma ORM for campus records and custom agent configurations.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Radix UI |
| Backend / API | Next.js Route Handlers |
| Database | MySQL |
| ORM | Prisma |
| Local AI | Ollama (configured model: `llama3`) |
| Charts | Recharts |

## Project Structure

```text
Campus_mind-main/
├── app/
│   ├── agent-builder/       # Custom agent creation interface
│   ├── agents/              # Departmental agent workspaces
│   ├── api/                 # Application API routes
│   ├── audit-logs/          # Audit log interface
│   └── dashboard/           # Main dashboard
├── components/              # Reusable UI and dashboard components
├── lib/
│   ├── data/                # Campus data and application store
│   ├── utils/               # Agent routing and utility functions
│   └── prisma.ts            # Prisma client
├── prisma/
│   ├── migrations/          # Database migrations
│   └── schema.prisma        # MySQL data models
├── public/                  # Static assets
├── scripts/                 # Database data migration/seed script
├── DATABASE_README.md       # Additional database notes
└── package.json
```

## Prerequisites

Install the following before running the project:

- Node.js (version 20.9 or later recommended)
- npm
- MySQL Server
- Ollama

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
```

Replace the URL and directory with your GitHub repository details.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="mysql://<username>:<password>@localhost:3306/campusmind"
```

Create the database in MySQL:

```sql
CREATE DATABASE campusmind;
```

Use your own MySQL username and password. Do not commit `.env` or publish database credentials.

### 4. Set up the database

Generate the Prisma Client:

```bash
npm run db:generate
```

Apply the Prisma migrations:

```bash
npm run db:migrate
```

The project also contains a data initialization script:

```bash
npm run db:seed
```

**Important:** The current seed script clears existing records in several tables before inserting its initial data. Run it only against a fresh or disposable development database, not a database containing data you need to keep.

### 5. Set up Ollama

Install and start Ollama, then download the model used by the chat API:

```bash
ollama pull llama3
```

Make sure the Ollama service is running and reachable at:

```text
http://localhost:11434
```

The chat API currently calls the `llama3` model through Ollama's local generate endpoint.

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate the Prisma Client |
| `npm run db:migrate` | Run Prisma development migrations |
| `npm run db:seed` | Initialize database data (clears existing records first) |
| `npm run db:reset` | Reset the database and re-run migrations; destructive |
| `npm run db:studio` | Open Prisma Studio |

## Database Models

The Prisma schema defines models for:

- Students
- Faculty
- Courses
- Attendance records
- Audit logs
- Custom agents
- Custom records

## Local AI Workflow

1. A user selects a departmental agent and submits a query.
2. The application prepares the agent instructions and relevant campus context.
3. The chat API sends the prompt to the locally running Ollama service.
4. Ollama generates a response using the configured local model.
5. The application returns the generated response to the user.

## Security Notes

- Keep `.env` files, database passwords, API keys, and other secrets out of GitHub.
- Use a dedicated database account instead of publishing or reusing administrator credentials.
- Ollama is expected to run locally; the chat API currently targets `localhost`.
- Review access control and deployment configuration before exposing the application to a public network.

## Future Improvements

Potential areas for extension include additional departmental agents, more integrations with institutional systems, configurable model selection, and stronger role-based access controls.

## Author

Developed as an AI-powered campus management and departmental assistance project.
=======
# CampusMind
Designed an extensible multi-agent AI platform for educational institutions, allowing administrators to  create and configure specialized AI agents for different departments without modifying application  source code. Agents handle departmental and administrative tasks using local LLM capabilities powered by Ollama.
>>>>>>> 3975cb227b0f0f8367b29b137fce0d21a7e1eee9

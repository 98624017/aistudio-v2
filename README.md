# AIStudio

Full-featured AI content creation platform with 15 AI-powered creative tools. Built as a modern monorepo with React 19 frontend and Express 5 backend.

## Tech Stack

| Category | Technology | Purpose |
|----------|-----------|---------|
| Package Management | pnpm 9 + Turborepo | Monorepo workspace management |
| Language | TypeScript 5.7 | Full-stack type safety |
| Frontend | React 19 + Vite 6 | SPA single-page application |
| Routing | React Router 7 | Client-side routing |
| State Management | Zustand + persist | Lightweight state with localStorage persistence |
| Styling | Tailwind CSS 4 | Utility-first CSS framework |
| 3D Rendering | Three.js | PBR material preview, Mockup rendering |
| i18n | i18next + react-i18next | Chinese/English bilingual support |
| Backend | Express 5 | REST API server |
| ORM | Prisma 6 | Type-safe database operations |
| Database | PostgreSQL 16 | Structured data storage |
| Cache/Queue | Redis 7 + BullMQ | Async task queue processing |
| Authentication | Auth0 | OAuth + username/password login |
| AI Engine (Primary) | Google Vertex AI | Image generation/editing |
| AI Engine (GIF) | Google Gemini | Sprite sheet generation |
| AI Engine (Fallback) | Replicate | Fallback when primary engine fails |
| File Storage | Cloudflare R2 | S3-compatible object storage |
| Validation | Zod | Runtime type validation |

## Project Structure

```
aistudio/
├── packages/
│   ├── web/                          # Frontend SPA (React 19 + Vite 6)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── ui/               # Base UI components
│   │   │   │   ├── layout/           # Header, Footer, MainLayout
│   │   │   │   └── shared/           # ImageUploader, TaskPoller, LazyImage, etc.
│   │   │   ├── tools/                # 15 AI tools (each in its own directory)
│   │   │   ├── stores/               # Zustand stores
│   │   │   ├── hooks/                # Custom React hooks
│   │   │   ├── pages/                # Route pages
│   │   │   ├── i18n/                 # Internationalization (zh/en)
│   │   │   └── lib/                  # Utility functions
│   │   └── vite.config.ts
│   ├── api/                          # Backend API (Express 5 + Prisma 6)
│   │   ├── src/
│   │   │   ├── routes/               # Express routes
│   │   │   │   ├── aitools/          # 15 tool API endpoints
│   │   │   │   ├── credits/          # Credit system
│   │   │   │   ├── auth/             # Authentication
│   │   │   │   ├── tasks/            # Task management
│   │   │   │   └── share/            # Community sharing
│   │   │   ├── services/
│   │   │   │   ├── ai/               # AI Provider abstraction layer
│   │   │   │   ├── prompt/           # Prompt template engine
│   │   │   │   ├── storage/          # R2 storage
│   │   │   │   └── queue/            # BullMQ task queue
│   │   │   ├── middleware/           # Auth, rate limiting, error handling
│   │   │   └── prisma/              # DB schema & migrations
│   │   └── package.json
│   └── shared/                       # Shared package
│       └── src/
│           ├── types/                # Shared TypeScript types
│           ├── constants/            # Tool configs, preset data
│           └── validation/           # Zod schema validation
├── docker-compose.yml                # PostgreSQL + Redis
├── package.json                      # pnpm workspace root
├── turbo.json                        # Turborepo config
└── .env.example                      # Environment variable template
```

## Getting Started

### Prerequisites

- **Node.js** 20+
- **pnpm** 9+
- **PostgreSQL** 16
- **Redis** 7

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd aistudio

# Install dependencies
pnpm install

# Copy environment variables and configure
cp .env.example packages/api/.env
# Edit packages/api/.env with your Auth0, database, Redis, and AI provider credentials

# Start infrastructure (PostgreSQL + Redis)
docker compose up -d

# Run database migrations
pnpm --filter api db:migrate

# Seed initial data (optional)
pnpm --filter api db:seed
```

### Development

```bash
# Start all packages in development mode (frontend + backend)
pnpm dev

# Start individual packages
pnpm --filter web dev       # Frontend only (http://localhost:5173)
pnpm --filter api dev       # Backend only (http://localhost:3001)

# Build all packages
pnpm build

# Run tests
pnpm test

# Type checking
pnpm typecheck

# Linting
pnpm lint
```

## AI Tools

AIStudio includes 15 AI-powered creative tools:

| # | Tool | Description |
|---|------|-------------|
| 1 | **GIF Animation** | Generate animated GIFs from text descriptions using sprite sheet technique (9 frames, 3x3 grid) |
| 2 | **E-commerce Product** | Create professional product images with customizable backgrounds and color schemes |
| 3 | **WeChat Stickers** | Generate WeChat sticker packs in 14+ styles (6x4 grid, 24 stickers per sheet) |
| 4 | **Xiaohongshu Cover** | Design Xiaohongshu (RED) post covers with title, subtitle, keywords, and layout |
| 5 | **Virtual Studio** | Professional portrait photography with 9 lens types, 10 lighting setups, and scene control |
| 6 | **Mockup Generator** | Composite design drafts onto mockup templates for realistic product previews |
| 7 | **Portrait Enhancement** | AI-powered portrait retouching with photography styles and categories |
| 8 | **AI PBR Materials** | Generate physically-based rendering texture maps (albedo, normal, roughness, AO) at 2K/4K |
| 9 | **HDR Environment** | Create 2:1 equirectangular HDR environment maps from images |
| 10 | **Travel Photos** | Generate travel photography across 128 cities with season, weather, and time-of-day control |
| 11 | **Cover Maker** | Design video thumbnail covers from screenshots with customizable styles |
| 12 | **Paw Studio** | Create pet portraits with outfit, scene, and expression customization |
| 13 | **Packaging Design** | Transform 2D die-cut templates into 3D packaging mockups |
| 14 | **Storyboard** | Convert scripts into visual storyboard frames |
| 15 | **Prompt Master** | Analyze images or text and generate structured AI prompts |

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Backend    │────▶│  AI Providers │
│  React 19    │     │  Express 5   │     │  Vertex AI    │
│  Vite 6      │◀────│  Prisma 6    │     │  Gemini       │
│  Zustand     │     │  BullMQ      │     │  Replicate    │
└─────────────┘     └──────┬───────┘     └──────────────┘
                           │
                    ┌──────┴───────┐
                    │ Infrastructure│
                    │ PostgreSQL 16 │
                    │ Redis 7       │
                    │ Cloudflare R2 │
                    └──────────────┘
```

### Request Flow

1. Frontend sends request to API endpoint
2. API validates input, deducts credits, and creates a Task record
3. Task is enqueued to BullMQ for async processing
4. Worker picks up the task, builds prompt, and calls AI provider
5. On success: uploads result to R2, updates Task status
6. On failure: retries up to 3 times with exponential backoff, refunds credits on final failure
7. Frontend polls task status with incremental delays (2s, 3s, 4s, 5s)

### Code Splitting

- Vendor libraries are split into separate chunks (react, zustand, i18next, three.js)
- Each AI tool is lazy-loaded via `React.lazy` for automatic code splitting
- Route-level code splitting for all pages

## Testing

| Level | Tool | Coverage Target |
|-------|------|----------------|
| Unit Tests | Vitest | Prompt builders, credit calculations, parameter validation |
| API Integration | Vitest + Supertest | API endpoints, authentication, error handling |
| Component Tests | Vitest + Testing Library | Shared components, store logic |
| E2E Tests | Playwright | Critical user flows |
| **Coverage Target** | **80%+** | |

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Run E2E tests
pnpm test:e2e
```

## License

MIT

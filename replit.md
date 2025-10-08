# World Clock & Weather Application

## Overview

A full-stack web application that displays real-time world clocks and weather information for multiple cities across different time zones. The application features a time zone converter tool and provides current weather conditions alongside accurate local times for major cities worldwide.

Built with React on the frontend and Express.js on the backend, the application fetches timezone data from WorldTimeAPI and displays it in an intuitive, responsive interface using shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management, caching, and automatic refetching
- Custom query functions in `lib/queryClient.ts` handle API communication with standardized error handling
- Local component state using React hooks for UI interactions

**UI Component Library**
- shadcn/ui built on Radix UI primitives for accessible, composable components
- Tailwind CSS for utility-first styling with custom theme configuration
- CSS custom properties for dynamic theming (light/dark mode support)
- Theme configuration stored in `theme.json` with professional variant

**Key Design Patterns**
- Component composition with reusable UI primitives
- Custom hooks for shared logic (e.g., `use-mobile.tsx` for responsive behavior)
- Server-side data fetching with client-side caching to minimize API calls
- Real-time updates using interval-based polling for clock displays

### Backend Architecture

**Server Framework**
- Express.js with TypeScript in ESM module format
- Custom middleware for request logging with response capture
- Error handling middleware for consistent error responses

**API Design**
- RESTful endpoints under `/api` prefix
- `/api/timezones` - Fetches current time data for all configured cities
- `/api/weather` - Retrieves weather information (structure defined but implementation may be incomplete)
- `/api/cities` - Provides city metadata including coordinates and timezone identifiers

**Data Flow**
- Backend acts as a proxy/aggregator for external APIs
- Parallel promise execution for fetching data from multiple timezones
- Graceful error handling with filtered results (null values removed)
- Response caching handled by frontend React Query layer

**Development Workflow**
- `tsx` for running TypeScript server code in development
- Vite middleware integration for seamless frontend development
- Production build combines esbuild for backend and Vite for frontend

### External Dependencies

**Third-Party APIs**
- **WorldTimeAPI** (`worldtimeapi.org`) - Provides accurate timezone data including UTC offsets, DST information, and current datetime for specific timezones
- **Weather Service** - Weather data integration appears planned (endpoints exist but may need implementation)

**Database**
- **PostgreSQL** via Neon Database (`@neondatabase/serverless`)
- Drizzle ORM for type-safe database queries and schema management
- Schema migrations stored in `./migrations` directory
- Minimal user schema currently defined (likely a template placeholder)
- Connection via `DATABASE_URL` environment variable

**Key Libraries**
- `date-fns` for date/time manipulation and formatting
- `zod` for runtime type validation (used with Drizzle)
- `express-session` with `connect-pg-simple` for session storage (dependencies present but may not be actively used)

**UI Dependencies**
- Multiple Radix UI primitives for accessible component foundations
- `class-variance-authority` and `clsx` for dynamic className composition
- `cmdk` for command palette functionality
- `react-hook-form` with resolvers for form validation

**Build & Development Tools**
- TypeScript compiler with strict mode enabled
- ESLint/Prettier configuration implied by project structure
- Module path aliases (`@/*` for client, `@shared/*` for shared types)
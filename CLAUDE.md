# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in a chat interface, and Claude generates React code that renders in a sandboxed iframe preview. Components live in a virtual filesystem (no files written to disk). Registered users get project persistence via SQLite/Prisma.

## Commands

- `npm run setup` — Install deps, generate Prisma client, run migrations (first-time setup)
- `npm run dev` — Start dev server with Turbopack (http://localhost:3000)
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npm run test` — Run all tests with Vitest
- `npx vitest run src/path/to/test.test.ts` — Run a single test file
- `npx prisma migrate dev` — Apply database migrations
- `npm run db:reset` — Reset database (destructive)

## Architecture

### AI Chat Flow

1. User sends message via chat UI → `ChatProvider` (`src/lib/contexts/chat-context.tsx`) calls `/api/chat` with messages + serialized virtual filesystem
2. API route (`src/app/api/chat/route.ts`) uses Vercel AI SDK `streamText` with two tools: `str_replace_editor` (create/edit/insert files) and `file_manager` (rename/delete)
3. Tool calls stream back to client → `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`) applies file mutations to the in-memory `VirtualFileSystem`
4. `PreviewFrame` watches for filesystem changes, transforms JSX via Babel standalone, builds an import map with blob URLs, and renders in a sandboxed iframe

### Virtual File System

`VirtualFileSystem` (`src/lib/file-system.ts`) is the core abstraction — a tree of `FileNode` objects with both a flat `Map<path, node>` and parent-child relationships. It exists on both server (for tool execution during streaming) and client (for UI state). Serializes to/from JSON for API transport and database persistence.

### Preview Pipeline

`src/lib/transform/jsx-transformer.ts` handles the client-side preview:
- Transforms JSX/TSX files using `@babel/standalone`
- Creates blob URLs for each transformed file
- Builds an ES module import map (`@/` alias maps to root `/`)
- Third-party imports resolve via `esm.sh`
- CSS files are collected and injected as `<style>` tags
- Missing local imports get placeholder modules

### Provider Pattern

`src/lib/provider.ts` — When `ANTHROPIC_API_KEY` is set, uses Claude Haiku 4.5 via `@ai-sdk/anthropic`. Without it, a `MockLanguageModel` returns static component code (counter/form/card based on prompt keywords). The mock limits to 4 tool-call steps vs 40 for real API.

### Auth & Data

- JWT-based auth using `jose` (not NextAuth). Sessions managed in `src/lib/auth.ts`, middleware protects `/api/projects` and `/api/filesystem` routes.
- Prisma with SQLite (`prisma/dev.db`). Prisma client output is in `src/generated/prisma/`.
- Anonymous users can use the app without auth; their work is tracked client-side (`src/lib/anon-work-tracker.ts`). Authenticated users get project persistence.

### Routing

- `/` — Anonymous users see `MainContent` directly. Authenticated users redirect to their most recent project or create a new one.
- `/[projectId]` — Project page, loads saved messages and filesystem data.

### UI Structure

`MainContent` (`src/app/main-content.tsx`) is the main layout: resizable left panel (chat) and right panel (preview/code toggle). The code view has a file tree + Monaco editor. Uses shadcn/ui (new-york style) with Radix primitives.

## Key Conventions

- Path alias: `@/*` maps to `./src/*`
- UI components: shadcn/ui in `src/components/ui/`, app components alongside their feature folders
- Tests: colocated in `__tests__/` directories next to source files, using Vitest + React Testing Library + jsdom
- Tailwind CSS v4 (PostCSS-based, not a config file)
- The AI system prompt (`src/lib/prompts/generation.tsx`) instructs the model to always create `/App.jsx` as the entry point, use Tailwind for styling, and use `@/` import aliases

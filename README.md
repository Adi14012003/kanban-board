# Kanban Board

A polished Kanban task board — React + TypeScript + Supabase + dnd-kit.

## Quick Start

```bash
npm install
cp .env.example .env   # fill in Supabase credentials
npm run dev
```

## Setup

1. Create a Supabase project at supabase.com
2. Run `schema.sql` in your Supabase SQL Editor
3. Enable Anonymous auth: Authentication → Providers → Anonymous → Enable
4. Copy Project URL + anon key into `.env`

## Deploy to Vercel

Push to GitHub → import on vercel.com → add env vars → deploy.

## Features

Drag-and-drop Kanban board · Guest sessions (anonymous auth) · RLS per user
Labels/tags · Due date indicators · Comments · Activity log · Search & filters · Board stats

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the frontend for **SAP DM PPD Insights**, a SvelteKit application that visualizes SAP Digital Manufacturing Production Process Designer (PPD) data. It provides dashboards for analyzing lines of code, process flow durations, and comparing PPDs between Quality and Production environments.

## Commands

```bash
# Development
bun --bun run dev              # Start dev server with Vite
bun --bun run dev -- --open    # Start and open browser

# Build & Preview
bun --bun run build            # Build static site to ../docs directory
bun --bun run preview          # Preview production build

# Code Quality
bun --bun run check            # Run svelte-check for type errors
bun --bun run check:watch      # Watch mode for type checking
bun --bun run lint             # Run Prettier check + ESLint
bun --bun run format           # Format code with Prettier
```

## Architecture

### Tech Stack
- **SvelteKit 2** with Svelte 5 (uses runes: `$state`, `$derived`, `$props`)
- **Bun runtime** for server-side SQLite database queries (`bun:sqlite`)
- **ECharts** for data visualization
- **mdsvex** for markdown content with Shiki syntax highlighting
- **Static adapter** - builds to `../docs` for GitHub Pages deployment

### Key Patterns

**Data Flow**: Server-side data loading via `+page.server.ts` files that query SQLite databases. Environment variables `PUBLIC_PROD_DB_PATH` and `PUBLIC_QUALITY_DB_PATH` configure database locations.

**Route Structure**:
- `/chart1/[tenant]`, `/chart2/[tenant]`, etc. - Chart pages with tenant parameter (production/quality)
- `/ppdiff` - PPD comparison tool between Quality and Production
- `/guideline` - JavaScript style guide rendered from markdown

**Components**: Atomic components in `src/lib/components/atoms/` with TypeScript interfaces in `src/lib/types/ui.ts`

**ECharts Integration**: Custom Svelte action in `src/lib/echarts.ts` for initializing charts

**Markdown Processing**: Custom remark plugins (`remark-extract-headers.js`, `remark-remove-skip-tag.js`) for table of contents and tag filtering

### Static Generation

Routes use `prerender = true` with explicit `entries` export for tenant-based routes. Base path is configured for GitHub Pages: `/SCZ4FE/leons-sap-dm-insights`

### Database Schema

The app queries tables: `shopFloor`, `processFlow`, `components` - representing SAP DM PPD hierarchies with script task content for lines-of-code analysis.
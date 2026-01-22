# SAP DM Insights - Integration Messages

Complete SAP Digital Manufacturing Integration Messages monitoring and analysis tool.

## Features

- **Integration Messages Viewer**: View and analyze SAP DM integration messages with advanced filtering
- **Real-time Statistics**: Track completion rates and failure percentages by message type
- **Multi-filter Support**: Filter by message types, statuses, plants, and date ranges
- **OAuth 2.0 Authentication**: Secure API access using client credentials flow
- **Parallel Data Fetching**: Efficient batch processing (5 concurrent requests, 1000 records per page)
- **Client-side Pagination**: Browse large datasets with 100 records per page

## Tech Stack

- **Frontend**: SvelteKit 2.x with Svelte 5
- **Runtime**: Bun (required for bun:sqlite support)
- **Database**: SQLite (via bun:sqlite)
- **API**: SAP DM Cloud APIs
- **Authentication**: OAuth 2.0 Client Credentials

## Prerequisites

- Bun v1.3.5 or higher
- SAP DM API credentials (client ID and secret)
- Access to SAP DM Quality environment

## Quick Start

```bash
# Clone repository
git clone https://github.boschdevcloud.com/MVH5KOR/vishwa-sap-dm.git
cd vishwa-sap-dm

# Install dependencies
bun install
cd frontend && bun install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Build
cd frontend && bun run build

# Run
bun ./build/index.js
```

## Development

```bash
cd frontend
bun run dev
```

Visit: `http://localhost:5173/integrationMessage`

## Documentation

- [Integration Messages Implementation](./frontend/INTEGRATION_MESSAGES_IMPLEMENTATION.md)
- [Push Instructions](./PUSH_INSTRUCTIONS.md)

## Support

For issues, create an issue in the repository.

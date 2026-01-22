# Script Task Analyzer Project Guide

## Project Overview

The Script Task Analyzer is a tool designed to fetch, analyze, and visualize data from SAP Digital Manufacturing (SAP DM), particularly focusing on Production Process Designs (PPDs) and their components, especially Script Tasks.

The project consists of two main parts:
1. A CLI Tool for data fetching, storage, and report generation
2. A Frontend for data visualization in the browser

## Repository Structure

```
scripttaskanalyzer/
├── .env                   # Environment variables (rename from .example.env)
├── db/                    # Database schemas and queries
├── frontend/              # SvelteKit web application
├── output/                # Stores JSON files of PPDs and process flows
├── scriptTasks/           # Exported JavaScript files from Script Tasks
├── src/                   # CLI tool source code
│   ├── config.ts          # Configuration settings
│   ├── cli.ts             # Command-line interface
│   ├── index.ts           # Main entry point
│   ├── queries.ts         # SQL queries for reports
│   ├── repositories/      # Data storage implementations
│   ├── services/          # Business logic services
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Utility functions
└── *.db                   # SQLite database files (e.g., 2025_05_01_PROD.db)
```

## Database Structure

The application uses SQLite to store:

1. **shopFloor** - Production Process Designs (PPDs)
2. **processFlow** - Cloud Processes within PPDs
3. **components** - Steps within processes (including Script Tasks)

## Key Features

### CLI Tool

1. **Data Fetching**: Extracts data from SAP DM and stores it locally
   - PPDs (Production Process Designs)
   - Cloud Processes
   - Components (including Script Tasks)

2. **Data Storage**: Multiple repository implementations
   - SQLite database (primary storage)
   - JSON files (backup/alternative storage)

3. **Report Generation**: Creates Excel reports with insights about:
   - Component counts per PPD/process
   - Lines of code in Script Tasks
   - Responsible users
   - Plant-specific statistics

4. **Script Task Export**: Extracts JavaScript content from Script Tasks for analysis

### Frontend (SvelteKit)

1. **PPD Comparison**: Visualizes differences between:
   - Quality and Production tenants
   - Different plants

2. **Data Visualization**: Uses ECharts for graphical representation
   - Chart1, Chart2, Chart3 (specific visualizations)
   - PPD differences by plant and environment

## Common Commands

### Setup

1. **Rename and Update .env file**:
   ```bash
   cp .example.env .env
   # Edit .env with your SAP DM credentials and settings
   ```

### Data Operations

1. **Fetch data from SAP DM**:
   ```bash
   bun run dev --fetch
   ```
   
   Fetch limited number of PPDs:
   ```bash
   bun run dev --fetch 10
   ```

2. **Generate reports**:
   ```bash
   bun run dev --report
   ```

3. **Export Script Tasks as JS files**:
   ```bash
   bun run dev --exportJS
   ```
   
   Export limited number of Script Tasks:
   ```bash
   bun run dev --exportJS 10
   ```

### Frontend Development

1. **Run the frontend development server**:
   ```bash
   cd frontend
   bun --bun run dev
   ```

## Database Files

The project works with multiple database files representing different SAP DM environments:
- `*_PROD.db` - Production environment data
- `*_Quality.db` - Quality environment data

These files are used by both the CLI tool and the frontend application.

## Implementation Details

### Data Processing Flow

1. `DataFetcher` class fetches data from SAP DM APIs
2. `DataProcessingService` processes the data through repositories
3. Multiple repository implementations (SQLite, JSON) store the data
4. Report and export services generate insights from the stored data

### Concurrency

The fetcher implements controlled concurrency to avoid overwhelming the SAP DM API:
- Configurable via `MAX_CONCURRENT_REQUESTS` in the .env file
- Default is 3 concurrent requests

### Error Handling

The fetch process includes retry logic with exponential backoff:
- Automatic retry for failed requests
- Pauses for 1 minute after repeated failures

## Frontend Features

The frontend visualizes data from the SQLite databases:
- PPD comparison between Quality and Production
- Plant-specific filtering (LoP1, LoP2, BrkP, SwP, HorP, QueP, BuP, etc.)
- Matched/unmatched PPD highlighting

## Dependencies

- **Bun**: JavaScript runtime and package manager
- **SQLite**: Local database storage
- **SvelteKit**: Frontend framework
- **ECharts**: Data visualization library
- **ExcelJS**: Excel report generation

## SAP DM Integration

The tool connects to SAP Digital Manufacturing through its API:
- Requires a valid JSESSION token for authentication
- Tenant ID needed for proper routing
- Base URL configuration for different environments (Quality, Production)

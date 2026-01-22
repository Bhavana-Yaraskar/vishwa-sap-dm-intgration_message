# Integration Messages UI - Implementation Guide

## Overview
This implementation provides a complete solution to fetch integration messages from SAP DM API and display them in a web UI with pagination.

## Components Created

### 1. **API Client Module** (`frontend/src/lib/integrationMessageApi.ts`)
- Handles OAuth authentication using Client Credentials flow
- Fetches integration messages from the API
- Supports pagination
- Can fetch all pages in parallel batches

### 2. **Server-Side Data Loader** (`frontend/src/routes/integrationMessage/+page.server.ts`)
- SvelteKit server load function
- Fetches integration messages based on URL query parameters
- Handles pagination (page, size)
- Returns data to the frontend

### 3. **UI Component** (`frontend/src/routes/integrationMessage/+page.svelte`)
- Displays integration messages in a responsive table
- Shows message details: ID, Type, Status, Timestamps, Plant, Production Order, Operation
- Color-coded status badges (COMPLETED = green, FAILED = red)
- Pagination controls (First, Previous, Page Numbers, Next, Last)
- Responsive design with sticky header

### 4. **Standalone Script** (`oauth-api-client.js`)
- Can be run independently to fetch all pages and export to CSV
- Parallel page fetching for better performance
- Progress tracking
- Automatic CSV export with timestamps

## Environment Variables Required

Add to your `.env` file in the frontend directory:

```env
CLIENT_ID="your-client-id"
CLIENT_SECRET="your-client-secret"
AUTH_URL="https://your-auth-server.com/oauth/token"
API_URL="https://your-api-server.com/integration"
```

## Usage

### Running the Web UI

1. Start the frontend development server:
```bash
cd frontend
bun run dev
```

2. Navigate to: `http://localhost:5173/integrationMessage`

3. Use pagination controls to browse through messages

### Running the Standalone Script

1. Fetch all integration messages and export to CSV:
```bash
cd /home/mvh5kor/leons-sap-dm-insights
bun run oauth-api-client.js
```

This will:
- Authenticate using OAuth
- Fetch all pages in parallel (5 at a time)
- Show progress
- Export to `integration_messages_YYYY-MM-DD.csv`

## API Filters

The following filters are applied:

- **Message Types**:
  - Production Order Yield Confirmation
  - Production Order Scrap Confirmation
  - Order Download
  
- **Overall Statuses**:
  - COMPLETED
  - FAILED

## Features

### Web UI
✅ Paginated table view
✅ Color-coded status indicators
✅ Formatted date/time display
✅ Responsive design
✅ Error handling
✅ Loading states

### CLI Script
✅ OAuth authentication matching Python reference
✅ Parallel page fetching (5 concurrent requests)
✅ Progress tracking
✅ CSV export with proper escaping
✅ Token expiration tracking

## API Response Structure

```typescript
{
  content: Array<IntegrationMessage>,
  totalPages: number,
  totalElements: number,
  number: number,      // current page
  size: number         // page size
}
```

## Customization

### Change Page Size
Edit `+page.server.ts`:
```typescript
const size = parseInt(url.searchParams.get('size') || '50'); // Change default
```

Or add URL parameter: `?size=50`

### Change Concurrent Requests
Edit `oauth-api-client.js`:
```javascript
const maxConcurrent = 10; // Increase for faster fetching
```

### Modify Filters
Edit both files to change:
- `messageTypes`
- `overallStatuses`
- Add additional query parameters

## File Structure

```
leons-sap-dm-insights/
├── oauth-api-client.js              # Standalone CLI script
├── _static_variables.json            # Token cache (auto-generated)
├── integration_messages_*.csv        # Exported data (auto-generated)
└── frontend/
    └── src/
        ├── lib/
        │   └── integrationMessageApi.ts   # API client module
        └── routes/
            └── integrationMessage/
                ├── +page.server.ts         # Server-side loader
                └── +page.svelte            # UI component
```

## Troubleshooting

### Authentication Fails
- Verify `CLIENT_ID` and `CLIENT_SECRET` are correct
- Check that `AUTH_URL` matches your environment (quality vs production)
- Ensure credentials are not expired

### No Data Displayed
- Check browser console for errors
- Verify API endpoint is accessible
- Check network tab for API response

### CSV Export Fails
- Ensure write permissions in the directory
- Check available disk space
- Verify all pages were fetched successfully

## Next Steps

1. ✅ OAuth authentication implemented
2. ✅ Integration message API integration complete
3. ✅ UI with pagination created
4. ✅ CSV export functionality added

Potential enhancements:
- Add search/filter controls in UI
- Add date range picker
- Add export button in web UI
- Add message detail modal
- Add refresh button
- Cache API responses

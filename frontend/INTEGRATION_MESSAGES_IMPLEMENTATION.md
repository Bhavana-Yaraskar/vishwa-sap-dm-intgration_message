# Integration Messages Implementation

## Overview
This implementation matches the `oauth-api-client.js` pattern to fetch SAP DM Integration Messages through a frontend interface with filters and statistics.

## Architecture

### Server-Side API Route
**File:** `/frontend/src/routes/api/integration-messages/+server.ts`

Implements the exact OAuth flow from `oauth-api-client.js`:
- OAuth 2.0 Client Credentials authentication
- Fetches all pages in parallel batches (5 concurrent)
- Page size: 1000 records per page
- Returns complete dataset with statistics

### Frontend Component  
**File:** `/frontend/src/routes/integrationMessage/+page.svelte`

Features:
- **Filters**: Message Types, Statuses, Plants, Date Range (Created From/To)
- **Validation**: All filters are required before fetching
- **Statistics Display**:
  - Total message count
  - Completed/Failed counts and percentages
  - Message type breakdown with percentages
- **Client-Side Pagination**: 100 records per page for viewing
- **Loading States**: Disabled buttons and loading indicator during fetch

## Input Parameters (from oauth-api-client.js)

### Message Types
- Production Order Yield Confirmation
- Production Order Scrap Confirmation  
- Production Order Quantity Confirmation

### Statuses
- COMPLETED
- FAILED

### Plants
- 7081, 7201, 7202, 7210, 7260, 7800, DCMLP, MX20, TR10, 7261

### Date Range
- Created From (datetime-local)
- Created To (datetime-local)
- Converted to ISO 8601 format for API

## API Flow (Matches oauth-api-client.js)

1. **Authentication**
   ```javascript
   pair = CLIENT_ID + ':' + CLIENT_SECRET
   auth = Base64(pair)
   POST to AUTH_URL with Basic auth
   ```

2. **Fetch First Page**
   ```javascript
   GET /integration/v1/integrationMessages
   Query params: messageTypes, overallStatuses, size=1000, page=0
   Optional: createdOnFrom, createdOnTo, plants
   ```

3. **Determine Total Pages**
   ```javascript
   totalPages = response.totalPages
   ```

4. **Fetch Remaining Pages in Parallel**
   ```javascript
   maxConcurrent = 5
   Process pages in batches of 5
   ```

5. **Return Complete Dataset**
   ```javascript
   allMessages[] with totalCount and statistics
   ```

## Usage

1. Start dev server:
   ```bash
   cd frontend
   bun run dev
   ```

2. Navigate to `/integrationMessage`

3. Select filters:
   - Choose message types (multiselect)
   - Choose statuses (multiselect)
   - Choose plants (multiselect)
   - Select date range

4. Click "Apply Filters"

5. View statistics and paginated data

## Key Differences from oauth-api-client.js

- **Server-Side Execution**: API calls run on SvelteKit server to avoid CORS
- **No CSV Export**: Data displayed in UI instead of exported
- **Client Pagination**: Large datasets paginated in browser (100/page)
- **Visual Statistics**: Cards and charts instead of console logs

## API Endpoint

**Local Development:** `http://localhost:5173/api/integration-messages`

**Parameters:**
- `messageTypes` (comma-separated)
- `overallStatuses` (comma-separated)
- `createdFrom` (ISO 8601)
- `createdTo` (ISO 8601)
- `plants` (comma-separated)

**Response:**
```json
{
  "messages": [...],
  "totalCount": 1234,
  "totalPages": 2
}
```

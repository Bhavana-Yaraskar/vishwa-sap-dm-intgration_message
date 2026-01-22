# PPDiff Concept and Functionalities

## Overview

The PPDiff (Production Process Design Difference) feature is a tool for comparing Production Process Designs (PPDs) between Quality and Production environments in SAP Digital Manufacturing. It helps identify differences between environments, which is crucial for maintaining consistency across tenant environments.

## Core Functionality

The PPDiff feature:

1. Retrieves PPDs and their process flows from both Quality and Production databases
2. Displays them side by side for comparison
3. Highlights missing PPDs and differences in process flow counts
4. Provides detailed process flow information for each PPD through expandable details

## Implementation Details

### Data Retrieval

The feature fetches data from two SQLite databases:
- Quality database (e.g., `2025_05_14_Quality.db`)
- Production database (e.g., `2025_05_01_PROD.db`)

For each database, it:
1. Retrieves all PPDs (from the `shopFloor` table)
2. Counts the number of process flows for each PPD (from the `processFlow` table)
3. Retrieves detailed process flow information for each PPD (name, shortText, id)

### Data Structure

The data structure follows the entity-relationship model:

1. `shopFloor` (PPD) - Primary entity that represents a Production Process Design
2. `processFlow` - Child entity that represents Cloud Processes within a PPD
3. `components` - Not used in this feature, but represents steps within process flows

### Matching Algorithm

PPDs are matched between environments based on name (case-insensitive). The matching algorithm:

1. For each PPD in the Quality environment, finds a matching PPD in Production by name
2. Identifies PPDs that exist in only one environment (highlighting them as "missing")
3. For PPDs that exist in both environments, compares their process flow counts
4. Highlights PPDs that have different process flow counts

### User Interface

The user interface consists of:

1. **Controls**
   - Checkbox to toggle matching PPDs by name
   - Checkbox to show/hide process flow counts
   - Dropdown to filter PPDs by plant (LoP1, LoP2, BrkP, SwP, HorP, QueP, BuP, etc.)

2. **Side-by-side View**
   - Quality PPDs on the left
   - Production PPDs on the right
   - PPDs are aligned by name when matching is enabled

3. **Visual Indicators**
   - Red background: PPD exists in only one environment
   - Orange background: PPD exists in both environments but has different process flow counts

4. **Expandable Details**
   - Each PPD can be expanded to show its process flows
   - Process flows display name and description (shortText)
   - Expansion state is preserved within the session

## Usage

### Basic Comparison

1. Load the `/ppdiff` route
2. View side-by-side comparison of PPDs in Quality and Production
3. Look for red-highlighted PPDs (missing in one environment)
4. Look for orange-highlighted PPDs (different process flow counts)

### Detailed Analysis

1. Click on a PPD to expand and see its process flows
2. Compare process flows between environments to identify specific differences
3. Use the plant filter to focus on a specific plant's PPDs

### Filtering

1. Use the plant dropdown to filter PPDs by plant
2. This helps focus on a specific plant when comparing environments

## Technical Implementation

### Frontend (SvelteKit)

- `/ppdiff/+page.server.ts`: Server-side data fetching from SQLite databases
- `/ppdiff/+page.svelte`: Client-side rendering and user interface

### Key Components

1. **Data Fetching**
   ```typescript
   // Fetch PPDs with process flow counts and details
   const shopFloorsProd = prodDb.query(`
     SELECT 
       shopFloor.id AS 'ppd_id',
       shopFloor.shortText AS 'PPD', 
       COUNT(processFlow.id) AS 'processFlowCount'
     FROM shopFloor
     LEFT JOIN processFlow ON shopFloor.id = processFlow.shopFloorId
     GROUP BY shopFloor.shortText
   `).all() as ShopFloorRow[];
   ```

2. **Process Flow Details**
   ```typescript
   // Get process flows for each PPD
   const getProcessFlows = (db: Database, ppdId: string): ProcessFlowRow[] => {
     return db.query(`
       SELECT 
         processFlow.id, 
         processFlow.name, 
         processFlow.shortText
       FROM processFlow
       WHERE processFlow.shopFloorId = ?
       ORDER BY processFlow.name
     `).all(ppdId) as ProcessFlowRow[];
   };
   ```

3. **Matching Algorithm**
   ```typescript
   // Find matching item in the other array
   function findMatchingItem(item, otherList) {
     return otherList.find(otherItem => 
       otherItem.name.toLowerCase() === item.name.toLowerCase()
     );
   }
   ```

4. **HTML Structure**
   ```html
   <details>
     <summary>
       PPD Name (Process Flow Count)
     </summary>
     <ul class="process-flow-list">
       <li class="process-flow">
         <span class="process-flow-name">Process Flow Name</span>
         <span class="process-flow-description">Description</span>
       </li>
       <!-- Additional process flows -->
     </ul>
   </details>
   ```

## Future Enhancements

Possible future enhancements for the PPDiff feature:

1. **Process Flow Comparison**: Compare individual process flows for differences
2. **Component Comparison**: Compare components (steps) within matching process flows
3. **Synchronization**: Add ability to sync PPDs between environments
4. **Difference Analysis**: Provide detailed analysis of differences in process flows
5. **Export**: Allow exporting the comparison results for reporting

## Conclusion

The PPDiff feature is a valuable tool for maintaining consistency between Quality and Production environments in SAP Digital Manufacturing. By highlighting differences in PPDs and process flows, it helps identify potential issues before they impact production operations.

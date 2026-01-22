# PPDiff Concept and Functionalities

## Overview

The PPDiff route in the Script Task Analyzer is designed to compare Production Process Designs (PPDs) between Quality and Production environments. It provides a visual interface to identify differences in PPDs and their associated Process Flows.

## Key Features

### 1. Side-by-Side Comparison

The PPDiff interface presents two columns:
- Left column: PPDs from the Quality environment
- Right column: PPDs from the Production environment

This side-by-side view allows users to easily identify discrepancies between environments.

### 2. Visual Indicators

The interface uses color-coding to highlight differences:
- **Red Background**: Indicates a PPD exists in one environment but is missing in the other
- **Orange Background**: Indicates a PPD exists in both environments but has a different number of Process Flows

### 3. Process Flow Drill-Down

Each PPD entry can be expanded to reveal its associated Process Flows:
- Uses HTML `<details>` and `<summary>` tags for an expandable view
- Expanding a PPD on either side automatically expands the corresponding PPD in the other column
- Shows Process Flow names and descriptions for detailed comparison

### 4. Filtering Options

The interface provides several filtering and display options:
- **Match PPDs**: When enabled, aligns PPDs with the same name for easier comparison
- **Show Process Flow Counts**: Displays the count of Process Flows for each PPD
- **Plant Filter**: Filters PPDs by plant (LoP1, LoP2, BrkP, SwP, HorP, QueP, BuP, etc.)

## Technical Implementation

### Data Structure

The comparison relies on data from two SQLite databases:
1. Quality environment database (`*_Quality.db`)
2. Production environment database (`*_PROD.db`)

Each database contains:
- `shopFloor` table (representing PPDs)
- `processFlow` table (representing Cloud Processes within PPDs)

### Data Flow

1. Server-side query retrieves PPDs with their Process Flow counts and details
2. PPDs are matched by name (case-insensitive comparison)
3. Process Flows are displayed as child elements of their parent PPD

### Synchronization Mechanism

The implementation ensures that when a user expands a PPD:
1. The expansion state is tracked in a shared state variable
2. Both the left and right columns reflect the same expansion state for corresponding PPDs
3. Empty spaces maintain their alignment with filled spaces to preserve the row structure

## Use Cases

### 1. Identifying Missing PPDs

Users can quickly identify which PPDs exist in one environment but not the other, helping to ensure consistency between environments.

### 2. Comparing Process Flow Counts

The visual indicators make it easy to spot PPDs that have different numbers of Process Flows between environments, which might indicate incomplete migrations or updates.

### 3. Detailed Process Flow Comparison

By expanding PPDs, users can compare the specific Process Flows in each environment, allowing for granular analysis of differences.

### 4. Plant-Specific Analysis

The plant filter enables users to focus on specific plant areas, making it easier to manage large numbers of PPDs.

## Future Enhancements

Potential future improvements to the PPDiff functionality could include:

1. **Direct Process Flow Comparison**: Highlighting specific Process Flows that exist in one environment but not the other
2. **Component-Level Comparison**: Extending the drill-down to show components within Process Flows
3. **Timestamp Comparison**: Showing when PPDs and Process Flows were last modified to identify recent changes
4. **Export Functionality**: Allowing users to export the comparison results for reporting

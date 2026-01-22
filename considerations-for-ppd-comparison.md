# Considerations for PPD Comparison

## Overview

This document outlines different approaches for enhancing the PPD comparison feature in the Script Task Analyzer to highlight differences in process flow counts between Quality and Production environments.

## Current Implementation

Currently, the comparison page:
- Shows two side-by-side lists of PPDs from Quality and Production environments
- Displays the process flow count in parentheses next to each PPD name
- Highlights in red background when a PPD exists in only one environment
- Does not highlight differences in process flow counts when a PPD exists in both environments

## Data Structure

The data comes from:
- Two SQLite databases (Quality and Production)
- The `shopFloor` table represents PPDs
- The `processFlow` table represents Cloud Processes within PPDs
- PPDs are matched by name (case-insensitive)
- Process flow counts are calculated using SQL GROUP BY and COUNT functions

## Possible Implementation Options

### Option 1: Modify Matching Logic

Update the `createAlignedItems` function to consider both the PPD name and process flow count when determining if items are matched.

**Pros:**
- Simple implementation
- Reuses existing matching logic

**Cons:**
- Conceptually incorrect - PPDs with the same name but different process flow counts are still considered the same PPD, just with different contents

### Option 2: Add Process Flow Count Difference Indicator

Keep the existing matching logic based on PPD names, but add a visual indicator when the process flow counts differ.

**Pros:**
- Preserves the existing semantics (PPDs are matched by name)
- Clearly separates "missing PPD" from "different process flow count"

**Cons:**
- Requires additional styling

### Option 3: Add a New Match Status

Extend the `ItemPair` type to include a new status field indicating whether the process flow counts match.

**Pros:**
- Most flexible solution
- Can represent multiple states (missing, different count, exact match)

**Cons:**
- More complex implementation
- Requires changes to multiple parts of the code

### Option 4: Compute Diff as Part of the Pair Creation

Calculate the difference in process flow counts during the pair creation process and store it as a property of the pair.

**Pros:**
- Makes the difference explicit
- Could enable additional features (sorting by difference magnitude, etc.)

**Cons:**
- Adds complexity to the data model

## Recommendation

**Option 2** provides the best balance of clarity and implementation simplicity. It maintains the current semantics of PPD matching while adding the additional visual indicator for process flow count differences.

This can be implemented by:
1. Adding a new CSS class for highlighting count differences
2. Modifying the `createAlignedItems` function to detect count differences
3. Applying the new CSS class to list items when counts differ

This approach clearly distinguishes between:
- PPDs that exist in both environments with identical process flow counts
- PPDs that exist in both environments but with different process flow counts
- PPDs that exist in only one environment

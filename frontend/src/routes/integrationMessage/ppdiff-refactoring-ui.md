# Refactoring Concept: `/ppdiff/+page.svelte`
## Towards Atomic Design & Componentization

---

## 1. Current Structure Analysis

### 1.1. Markup Hierarchy

- **Page Level**:  
  - `<div class="table">` is the main container.
  - `<header>` contains controls (checkboxes, select, legend) and column headers.
  - `<div class="two-columns-container">` holds all rows.
    - Each row is a `<div class="row">` with two columns.
      - Each column contains either a `<details class="ppd-details">` (for a PPD) or an empty row.
        - `<summary class="ppd-summary">` is the clickable header for the details.
        - Inside details:  
          - If process flows exist, a `<ul class="process-flows">` with `<li class="process-flow">` for each flow.
          - If not, a `<p class="no-process-flows">`.

### 1.2. CSS Structure

- Styles are deeply nested, using BEM-like class names.
- Many visual states (e.g., `.missing`, `.count-differs`) are handled via conditional classes.
- Some duplication (e.g., `.missing` styles repeated).

---

## 2. Atomic Design Mapping

### 2.1. Atoms

- **Checkbox** (with label)
- **Select** (plant filter)
- **Legend Item** (e.g., "Missing PPD", "Different Process Flow Count")
- **Process Flow Name/Description**
- **Empty Row**

### 2.2. Molecules

- **Control Group** (checkbox/select + label)
- **Legend** (group of legend items)
- **Process Flow Row** (single process flow, with missing state)
- **Process Flows List** (ul of process flows)
- **PPD Summary** (summary line for a PPD)
- **No Process Flows Message**

### 2.3. Organisms

- **PPD Details** (details element for a PPD, with summary and process flows)
- **PPD Row** (two columns, each with a PPD details or empty row)
- **Controls Bar** (all controls and legend)
- **Columns Header**

### 2.4. Template

- **PPD Diff Table** (header + all rows)

### 2.5. Page

- **PPDiffPage** (the whole page, including data logic)

---

## 3. Migration Steps

### Phase 1: Extract Atoms

- Create components for:
  - CheckboxWithLabel
  - SelectWithLabel
  - LegendItem
  - ProcessFlowName
  - ProcessFlowDesc
  - EmptyRow

### Phase 2: Extract Molecules

- Combine atoms into:
  - ControlGroup (wraps CheckboxWithLabel/SelectWithLabel)
  - Legend (wraps LegendItem)
  - ProcessFlowRow (wraps ProcessFlowName/Desc, handles missing state)
  - ProcessFlowsList (wraps multiple ProcessFlowRow)
  - PpdSummary (wraps name, count, click logic)
  - NoProcessFlows

### Phase 3: Extract Organisms

- Build:
  - PpdDetails (details element, summary, process flows, no flows)
  - PpdRow (two columns, each with PpdDetails or EmptyRow)
  - ControlsBar (all controls + legend)
  - ColumnsHeader

### Phase 4: Template & Page

- PpdDiffTable (header + all rows)
- PpdDiffPage (data logic, passes props to template)

### Phase 5: CSS Refactor

- Move relevant styles into component-scoped `<style>` blocks for each new component.
- For styles that are used by multiple components (e.g., `.missing`, `.count-differs`), extract them into a global CSS file (e.g., `src/app.css` or `src/global.css`).
- Use Svelte's `:global` selector for any global class that must be referenced in multiple components, e.g.:
  ```css
  :global(.missing) {
    background-color: #ffcccc;
    color: #cc0000;
  }
  ```
- Prefer local, component-scoped styles for all visual details that are unique to a component.
- Use CSS variables for shared colors and states, and define them in the global CSS file or at the root level.
- After all markup is migrated, remove unused styles from `+page.svelte` and ensure it contains only styles for markup that remains in that file.
- Test the UI after each migration step to ensure visual consistency.
- Document any global classes or variables in a central place (e.g., a `STYLE_GUIDE.md` or in the global CSS file).

---

## 4. Migration Guidelines

- Start with the smallest, most reusable pieces (atoms).
- Each phase should be a PR, with tests and visual checks.
- Ensure all props are typed and documented.
- Use Svelte's `<slot>` and prop forwarding for flexibility.
- Gradually move logic out of the page and into components as needed.
- After each phase, update the main page to use new components.

---

## 5. Benefits

- Improved readability and maintainability.
- Easier to test and reuse UI elements.
- Clear separation of concerns.
- Styles are encapsulated, reducing side effects.

---

## 6. Example Component Tree

```
PPDiffPage
  └─ PpdDiffTable
      ├─ ControlsBar
      │   ├─ ControlGroup (CheckboxWithLabel/SelectWithLabel)
      │   └─ Legend
      │       └─ LegendItem
      ├─ ColumnsHeader
      └─ TwoColumnsContainer
          └─ PpdRow
              ├─ PpdDetails
              │   ├─ PpdSummary
              │   └─ (ProcessFlowsList | NoProcessFlows)
              └─ (repeat for right column)
```

---

## 7. Next Steps

- Review and approve this plan.
- Begin with Phase 1: Atoms extraction.

---

This document should guide a senior developer through the refactoring process, ensuring a smooth transition to a maintainable, atomic component structure.

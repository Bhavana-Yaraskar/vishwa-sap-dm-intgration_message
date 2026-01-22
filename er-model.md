# Entity Relationship Model for Script Task Analyzer

## Entities and Relationships

### shopFloor (Production Process Design - PPD)
- Represents a Production Process Design (PPD) in SAP Digital Manufacturing
- Primary Key: `id`
- Key Attributes:
  - `name`: The name of the PPD
  - `shortText`: Brief description
  - `description`: Detailed description
  - `status`: Current status of the PPD
  - `version`: Version information
  - `optLock`: Optimistic locking value
  - `activationGroupId`: ID for activation grouping
  - `modified`: Last modification timestamp
  - `created`: Creation timestamp
  - `active`: Whether the PPD is active

### processFlow (Cloud Process)
- Represents a Cloud Process within a PPD
- Primary Key: `id`
- Foreign Key: `shopFloorId` references `shopFloor(id)`
- Key Attributes:
  - `name`: The name of the process flow
  - `shortText`: Brief description
  - `description`: Detailed description
  - `version`: Version information
  - `content`: XML content of the process flow
  - `status`: Current status
  - `publishStatus`: Publishing status
  - `createdBy`: User who created the process flow
  - `modified`: Last modification timestamp
  - `type`: Type of process flow
  - `published`: Whether the process is published

### components (Steps within Processes)
- Represents steps within a process flow, including Script Tasks
- Primary Key: `id`
- Foreign Key: `pfId` references `processFlow(id)`
- Key Attributes:
  - `name`: The name of the component
  - `stepName`: Name of the step in the process
  - `type`: Type of component (e.g., Script Task)
  - `description`: Description of the component
  - `content`: The content of the component (e.g., JavaScript code for Script Tasks)
  - `action`: Action to be performed
  - `status`: Current status
  - Other configuration attributes

## Relationships

1. **One-to-Many**: A `shopFloor` (PPD) can contain multiple `processFlow` entities
   - A PPD can have zero or many Cloud Processes
   - Each Cloud Process belongs to exactly one PPD

2. **One-to-Many**: A `processFlow` (Cloud Process) can contain multiple `components`
   - A Cloud Process can have zero or many Components (Steps)
   - Each Component belongs to exactly one Cloud Process

## Diagram (ASCII)

```
shopFloor (PPD)       processFlow (Cloud Process)       components (Steps)
+----------------+    +------------------------+        +----------------+
| id (PK)        |    | id (PK)                |        | id (PK)        |
| name           |    | name                   |        | name           |
| shortText      |    | shortText              |        | stepName       |
| description    |    | description            |        | type           |
| status         |<---| shopFloorId (FK)       |<-------| pfId (FK)      |
| version        |1   | version                |1       | description    |
| optLock        |    | content                |        | content        |
| activationGroupId   | status                 |        | action         |
| modified       |    | publishStatus          |        | status         |
| created        |    | createdBy              |        | ...            |
| active         |    | modified               |0..*    | ...            |
+----------------+0..*| ...                    |        +----------------+
                      +------------------------+
```

## Key Business Rules

1. PPDs can exist in different environments (Quality, Production) and can be compared between them
2. PPDs are organized by plant (LoP1, LoP2, BrkP, SwP, HorP, QueP, BuP, etc.)
3. Each PPD can contain multiple process flows
4. Each process flow can contain multiple components, including Script Tasks
5. Script Tasks contain JavaScript code that can be analyzed and exported

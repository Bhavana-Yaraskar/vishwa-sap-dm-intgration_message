# scripttaskanalyzer

This repository contains two applications:

## CLI-Tool

**Location:** /src  
**Purpose:**
- Fetch data from SAP DM
- Store the data locally (on PC) in a SQLite DB, json files, .js files (for Script Tasks)
- Generate certain .csv or .xlsx reports

## Frontend 

**Location:** /frontend  
**Purpose:**
- Visualize data in the browser
  - PPDs and child objects (cloud processes, script tasks)
  - differences between plants
  - differences between Quality and PROD tenant

## How to use

### 1) Rename and Update .env

Make sure that the parameters are correct

### 2) Fetch all the data from SAP DM

```bash
bun run dev --fetch
```

### 3) Generate the reports

```bash
bun run dev --report
```

### 4) Export the ScriptTasks as .js Files

```
bun run dev --exportJS
```

## Setup environment

To install dependencies:

```bash
bun install
```

This project was created using `bun init` in bun v1.1.27. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.

## Run SQL Queries via sqlite3

You can query the SQL DB that the --fetch command created with `sqlite3`.

Install sqlite3: `sudo apt update && sudo apt install sqlite3`

Example:

```bash
cat select.sql | sqlite3 -readonly -json sqlite.db
```
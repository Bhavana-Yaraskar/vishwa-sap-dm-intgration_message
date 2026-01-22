import { parseArgs } from "util";

export function cli() {
    const {values, positionals} = parseArgs({
    args: Bun.argv,
    options: {
      fetch: {
        type: 'boolean',
        short: 'f',
      },
      report: {
        short: 'r',
        type: 'boolean'
      },
      exportJS: {
        short: 'e',
        type: 'boolean'
      },
    },
    strict: true,
    allowPositionals: true
  })

  const args = positionals.slice(2);

  // Check for multiple numeric arguments when multiple flags are used
  if ((values.fetch && values.exportJS) && args.length > 0) {
    console.error("Error: When using multiple commands, numeric arguments are not allowed.");
    console.error("Please use either `--fetch N` or `--exportJS N`, not both with numbers.");
    process.exit(1);
  }

  if (!values.fetch && !values.report && !values.exportJS) {
    console.log("SAP DM Analyzer");
    console.log("===============");

    console.log("(C) 2025 - Bosch Rexroth AG\nLeon Sczepansky\n\n");

    console.log("Use `bun run dev --fetch` to query SAP DM and build a local DB.");
    console.log("Use `bun run dev --fetch 10` to query just the first 10 PPDs.");
    console.log("Use `bun run dev --report` to query the local DB and build a excel report.");
    console.log("Use `bun run dev --exportJS` to export all ScriptTasks to .js files");
    console.log("Use `bun run dev --exportJS 10` to export only the first 10 ScriptTasks.");
    console.log("Use `bun run dev --fetch --report --exportJS` to run all commands in sequence.");
    console.log("Note: When combining `--fetch` and `--exportJS`, numeric limits can only be used with one command.");
  }
  return { values, args };
}
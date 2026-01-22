import { Database } from "bun:sqlite";
import { config } from "$config";
import { queries } from "../queries";

export class JSExportService {
  private db: Database;
  
  constructor(dbPath: string = config.dbPath) {
    this.db = new Database(dbPath, {
      readonly: true,
    });
  }

  async exportScriptTasks(top: number = 0): Promise<void> {
    const stmt = this.db.query(queries.scriptTaskExport);
    const rows = stmt.all() as Record<string, any>[];
    
    if (rows.length === 0) {
      console.warn(`No results.`);
      return;
    }

    if (top != 0) { // just export the Top 10
      const top_or_min = Math.min(rows.length, top);
      for (let i = 0; i < top_or_min; i++) {
        const row = rows[i];
        Bun.write(`${config.scriptTaskDir}/${row.ppdName}/${row.process}/${row.process}_${row.stepName}_${row.responsible}.js`, row.content);
      }
      console.log(`Exported top ${top_or_min} ScriptTasks.`);
      return;
    }

    rows.forEach((row) => { // export all ScriptTasks
        Bun.write(`${config.scriptTaskDir}/${row.ppdName}/${row.process}/${row.process}_${row.stepName}_${row.responsible}.js`, row.content)
    });

    console.log(`Exported ${rows.length} ScriptTasks.`);
  }
}
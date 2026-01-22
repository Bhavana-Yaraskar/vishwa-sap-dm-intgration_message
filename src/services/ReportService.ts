import { Database } from "bun:sqlite";
import ExcelJS from "exceljs";
import { config } from "$config";

export class ReportService {
  private db: Database;
  
  constructor(dbPath: string = config.dbPath) {
    this.db = new Database(dbPath, {
      readonly: true,
    });
  }

  async generateExcelReport(
    queries: Record<string, string>,
    outputPath: string = config.reports.outputPath
  ): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    
    for (const [queryName, queryString] of Object.entries(queries)) {
      await this.addQueryResultsToWorksheet(queryString, workbook, queryName);
    }
    
    await workbook.xlsx.writeFile(outputPath);
    console.log(`Report generated at: ${outputPath}`);
  }

  private async addQueryResultsToWorksheet(
    query: string, 
    workbook: ExcelJS.Workbook, 
    wsName: string
  ): Promise<void> {
    const stmt = this.db.query(query);
    const rows = stmt.all() as Record<string, any>[];
    
    if (rows.length === 0) {
      console.warn(`No results for query in worksheet: ${wsName}`);
      return;
    }

    const worksheet = workbook.addWorksheet(wsName);
    const columns = Object.keys(rows[0]);
    worksheet.columns = columns.map((name) => ({ header: name, key: name }));

    rows.forEach((row) => {
      worksheet.addRow(row);
    });

    // Highlight links
    const columns_with_links = worksheet.columns.filter(c => c.header == 'PPD');
    columns_with_links.forEach(col => {
      if (col.eachCell) {
        col.eachCell((c, i) => {
          if (i > 1) {
            c.value = {formula: `${c.value}`};
            c.font = {
              color: {argb: '0000FF'},
              underline: 'single'
            };
          }
        });
      }
      
  })

    console.log(`Exported ${rows.length} rows to worksheet: ${wsName}`);
  }
}
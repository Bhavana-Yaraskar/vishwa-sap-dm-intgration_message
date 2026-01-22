import { DataProcessingService } from "$services/DataProcessingService";
import { ReportService } from "$services/ReportService";
import { config } from "$config";
import { queries} from './queries';
import { cli } from './cli';
import { JSExportService } from "$services/JSExportService";

async function main(): Promise<void> {
  const { values, args } = cli();
  const {fetch, report, exportJS} = values;
  
  // Determine which command should use the numeric argument
  let fetchLimit: number | undefined;
  let exportLimit: number | undefined;
  
  if (args.length > 0) {
    const numericArg = parseInt(args[0]);
    if (!isNaN(numericArg)) {
      // If only fetch is enabled or both are enabled, prioritize fetch for the numeric argument
      if (fetch && !exportJS) {
        fetchLimit = numericArg;
      }
      // If only exportJS is enabled, apply the numeric argument to it
      else if (!fetch && exportJS) {
        exportLimit = numericArg;
      }
      // Both are enabled - we should have errored out in the CLI function
    }
  }

  console.time('cli execution time');

  if (fetch) {
    const processor = new DataProcessingService({top: fetchLimit});
    try {
      // const count = await processor.processAllShopFloors();
      const count = await processor.processAllIntegratedMessages();
      console.log(`Successfully processed ${count} shop floors / PPDs`);
    } catch (error) {
      console.error("Error in main execution:", error);
    } finally {
      processor.finalize();
    }
  }
  
  if (report) {
    const reporter = new ReportService(config.dbPath);
    await reporter.generateExcelReport(queries);
  }

  if (exportJS) {
    const exporter = new JSExportService(config.dbPath);
    await exporter.exportScriptTasks(exportLimit);
  }

  console.timeEnd('cli execution time');
}

main();
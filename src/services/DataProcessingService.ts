import { DataFetcher } from "./DataFetcher";
import { SQLiteRepository, JSONFileRepository } from "$repositories/index";
import type { IDataRepository } from "$repositories/interfaces";
import { config } from "$config";
import type { ProcessDefResponse } from "$types";

export class DataProcessingService {
  private fetcher: DataFetcher;
  private repositories: IDataRepository[];
  private processedCount = 0;
  private top: number;
  private maxConcurrency: number;
  
  constructor(options: {
    fetcher?: DataFetcher,
    repositories?: IDataRepository[],
    top?: number,
    maxConcurrency?: number
  } = {}) {
    this.fetcher = options.fetcher || new DataFetcher();
    this.repositories = options.repositories || [
      new SQLiteRepository(),
      new JSONFileRepository()
    ];
    this.top = options.top || 0;
    // Default to environment variable or fallback to 3 if not specified
    this.maxConcurrency = options.maxConcurrency || 
      (config.maxConcurrency ? parseInt(config.maxConcurrency) : 3);

    // Initialize all repositories
    for (const repository of this.repositories) {
      repository.initialize();
    }
  }

  async processProcessHistory(id:string,ppdId:string): Promise<void> {
     try {
      const processHistoryFlow = await this.fetcher.getMonitorProdProcesData(id);
      if (!processHistoryFlow) {
        console.log('inside monitor prod process********************************');
        throw Error(`processHistoryFlow has no data.`);
      }
      for (const repository of this.repositories) {
        repository.saveProcessHistoryData(processHistoryFlow,ppdId);
      }       
    } catch (error) {
      console.error(`Error processing process flow ${id}:`, error);
    }
  }
  
  async processAllShopFloors(): Promise<number> {
    if (!await this.fetcher.checkLoginValid()) { 
      throw new Error("Login not possible. Session token might have expired.");
    }
    //await this.processProcessHistory(); //    need to be removed after dynamic logic     
    const shopFloorData = await this.fetcher.fetchShopFloorData(this.top);    
    const shopFloorIds = shopFloorData.d.results.map(result => result.id);
    
    // Process shop floors in parallel with controlled concurrency
    await this.processInBatches(shopFloorIds, this.processShopFloor.bind(this));
    
    return this.processedCount;
  }

  async processAllIntegratedMessages(): Promise<void> {
    if (!await this.fetcher.checkLoginValid()) { 
      throw new Error("Login not possible. Session token might have expired.");
    }
    //await this.processProcessHistory(); //    need to be removed after dynamic logic     
    const intmessageData = await this.fetcher.getIntegrationMessageData();    
     for (const repository of this.repositories) {
        repository.saveintegrationmessageData(intmessageData);
      }
  }
  
  async processShopFloor(id: string): Promise<void> {
    try {
      const shopFloor = await this.fetcher.fetchShopFloorDetails(id);
      for (const repository of this.repositories) {
        repository.saveShopFloorData(shopFloor);
      }
      const processDefData = await this.fetcher.getProcessDefData();//to get procDefData
      // Process process flows in parallel with controlled concurrency
      const processFlowIds = shopFloor.pfs.map(pf => ({ id: pf.id, shopFloorName: shopFloor.shortText,ppdId : shopFloor.id}));
      await this.processInBatches(processFlowIds, 
        async (item) => await this.processProcessFlow(item.id, item.shopFloorName,processDefData,item.ppdId));
      
      this.processedCount += 1;
    } catch (error) {
      console.error(`Error processing shop floor ${id}:`, error);
    }
  }
  
  // async processDefProcessHistory( id:string): Promise<void> {
  //    try {
  //     const processHistoryFlow = await this.fetcher.getMonitorProdProcesData(id);
  //     if (!processHistoryFlow || processHistoryFlow.content.length === 0) {
  //       throw Error(`processHistoryFlow has no data.`);
  //     }
  //     else{
  //         for (const repository of this.repositories) {
  //         repository.saveProcessHistoryData(processHistoryFlow);
  //     } 
  //     }            
  //   } catch (error) {
  //     console.error(`Error processing process flow ${id}:`, error);
  //   }
  // }

  async processProcessFlow(id: string, shopFloorName: string,ProcesDefData: ProcessDefResponse,ppdId:string): Promise<void> {
    try {
      const processFlow = await this.fetcher.fetchProcessFlow(id);
      if (!processFlow) {
        throw Error(`PPD with ID ${id} has no data.`);
      }
      for (const repository of this.repositories) {
        repository.saveProcessFlow(processFlow, shopFloorName);
      }
      console.log('PPD Name : --------------------------------' +ppdId);
      console.log('process flow Name : ********************************' +processFlow.name);
      const ProcRefId = ProcesDefData.content.filter(item => item.procDefName === processFlow.name);
      console.log('process data length *************************'+ProcRefId.length)
       for (var index = 0; index < ProcRefId.length; index++) {
         const procDefId = ProcRefId[index].procDefId;
         console.log('Process Definition Id ____: '+index+ '---------'+ procDefId);
         await this.processProcessHistory(procDefId,ppdId);
       }
      
      const processDefId = await this.fetcher.fetchProcessFlow(id);

    } catch (error) {
      console.error(`Error processing process flow ${id}:`, error);
    }
  }
  
  /**
   * Process items in parallel batches with controlled concurrency
   * @param items Items to process
   * @param processFn Function to process each item
   */
  private async processInBatches<T>(items: T[], processFn: (item: T) => Promise<void>): Promise<void> {
    // Process in batches based on maxConcurrency
    for (let i = 0; i < items.length; i += this.maxConcurrency) {
      const batch = items.slice(i, i + this.maxConcurrency);
      const promises = batch.map(item => processFn(item));
      await Promise.all(promises);
    }
  }
  
  finalize(): void {
    for (const repository of this.repositories) {
      repository.close();
    }
  }
}
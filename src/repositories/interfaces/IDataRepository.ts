import type { ProcessFlow, ShopFloorResponse, ProcessHistoryResponse, IntegrationMessageResponce } from "$types";

/**
 * Interface defining the contract for data repositories
 */
export interface IDataRepository {
  /**
   * Initializes the repository
   */
  initialize(): Promise<void>;
  
  /**
   * Saves shop floor (PPD) data to the repository
   * @param data Shop floor response data
   */
  saveShopFloorData(data: ShopFloorResponse): Promise<void>;

  /**
   * Saves shop floor (PPD) data to the repository
   * @param data Shop floor response data
   */
  saveintegrationmessageData(data: IntegrationMessageResponce): Promise<void>;
  
  // /**
  //  * Saves process flow data to the repository
  //  * @param data Process flow data
  //  */
  // saveProcessFlow(data: ProcessFlow): Promise<void>;

    /**
   * Saves process flow data to the repository
   * @param data Process flow data
   * @param shopFloorName Optional parent element's name (required for file-based repositories)
   */
  saveProcessFlow(data: ProcessFlow, shopFloorName?: string): Promise<void>;

  /**
   * Saves Monitor Production Process (MPP) data to the repository
   * @param data Process History response data
   */
  saveProcessHistoryData(data: ProcessHistoryResponse,ppdId:string): Promise<void>;
  
  /**
   * Purges all data from the repository
   */
  purgeData(): Promise<void>;
  
  /**
   * Closes the repository connection
   */
  close(): Promise<void>;
}
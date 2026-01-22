import { config } from "$config";
import { fetchWithRetry } from "$utils";
import type { ODataShopFloorResponse, ShopFloorResponse, ProcessFlow,IntegrationMessageResponce, ProcessHistoryResponse, ProcessDefResponse } from "$types";

export class DataFetcher {
  private headers: Record<string, string>;
  
  constructor(headers = config.headers) {
    this.headers = headers;
  }
  
  async checkLoginValid(): Promise<boolean> {
    if (!config.apiBase) {
      throw new Error("SAP_DM_BASE_URL is not defined in the environment variables.");
    }
    const resp = await fetch(config.apiBase, {
      method: 'HEAD',
      headers: this.headers
    });

    if ([200, 404].includes(resp.status)) {
      console.log("Login via Session Cookie successful.");
      return true;
    }
    return false;
  }
  
  async fetchShopFloorData(top = 5, ppdName = ''): Promise<ODataShopFloorResponse> {
    const apiUrl = this.generateApiUrl(top, ppdName);
    const response = await fetchWithRetry(apiUrl, { method: "GET", headers: this.headers });
    return response.json();
  }
  
  async fetchShopFloorDetails(id: string): Promise<ShopFloorResponse> {
    const url = this.getPPDBaseUrl(id);
    return fetchWithRetry(url, { method: "GET", headers: this.headers }).then(res => res.json());
  }
  
  async fetchProcessFlow(id: string): Promise<ProcessFlow> {
    const url = `${config.apiBase}/sapdmdmiproductionProcessDesigner/${config.tenantId}/dmi/cdt/processFlows/${id}`;
    return fetchWithRetry(url, { method: "GET", headers: this.headers }).then(res => res.json());
  }
  
  async getMonitorProdProcesData(id: string): Promise<ProcessHistoryResponse>  
  {
      //const url =  `https://rb-dcmlp-d.execution.eu20-quality.web.dmc.cloud.sap/sapdmfndpemonitoring/~b1235d5c-0673-4db2-ba94-8f963f23b7cc~/dim/destinations/PE/api/v1/history/processes/pagination?procDefId=${id}&startTime=2025-08-01T13:03:49.000Z&endTime=2025-09-04T14:04:29.000Z&procStatuses=Running,Failed,Completed_with_Error,Completed,Terminated&pageNumber=0&pageSize=50&labels=`;
      const now = new Date();
      const endDate = now.toISOString();
      const stDate = Number(Bun.env.MPP_HISTORY_DATA_INDAYS || 30); // default to 30 days if not set
      const startDate = new Date(now.getTime() - stDate * 24 * 60 * 60 * 1000).toISOString();
      const url = `${config.apiBase}/sapdmfndpemonitoring/~b1235d5c-0673-4db2-ba94-8f963f23b7cc~/dim/destinations/PE/api/v1/history/processes/pagination?procDefId=${id}&startTime=${startDate}&endTime=${endDate}&procStatuses=Running,Failed,Completed_with_Error,Completed,Terminated&pageNumber=0&pageSize=50&labels=`;
      console.log(url);
      return fetchWithRetry(url, { method: "GET", headers: this.headers }).then(res => res.json());
  }

  async getIntegrationMessageData(): Promise<IntegrationMessageResponce>  {
    //const url =  `https://rb-dcmlp-d.execution.eu20-quality.web.dmc.cloud.sap/sapdmdmeintegrationmessagemonitor/~b08b609a-1903-4a8e-b454-b7f43336ca2e~/dme/messagedashboard-ms/IntegrationMessageItems?$count=true&$select=eventType,status,id,cpiCorrelationId,requestId,messageHeader&$filter=(messageHeader/overallStatus%20eq%20%27COMPLETED%27%20or%20messageHeader/overallStatus%20eq%20%27FAILED%27)%20and%20leadingMessage%20eq%20true%20and%20messageHeader/visible%20eq%20true&$orderby=lastUpdatedAt%20desc&$top=100&$skip=0`;
    const url =  `https://rb-dcmlp.execution.eu20-prod.web.dmc.cloud.sap/sapdmdmeintegrationmessagemonitor/~5534d4bb-9090-4dbb-9132-bc0bf7587a39~/dme/messagedashboard-ms/IntegrationMessageItems?$count=true&$select=eventType,status,id,cpiCorrelationId,requestId,messageHeader&$filter=(eventType%20eq%20%27sap.dsc.dm.ReportDIQuantityConfirmation.Requested.v1%27%20or%20eventType%20eq%20%27sap.dsc.dm.ReportErpScrapConfirmation.Requested.v1%27%20or%20eventType%20eq%20%27sap.dsc.dm.ReportErpScrapConfirmation.Requested.v2%27%20or%20eventType%20eq%20%27sap.dsc.dm.ReportErpYieldConfirmation.Requested.v1%27%20or%20eventType%20eq%20%27sap.dsc.dm.ReportErpYieldConfirmation.Requested.v2%27)%20and%20(messageHeader/overallStatus%20eq%20%27COMPLETED%27%20or%20messageHeader/overallStatus%20eq%20%27FAILED%27)%20and%20leadingMessage%20eq%20true%20and%20messageHeader/visible%20eq%20true&$orderby=lastUpdatedAt%20desc&$top=100&$skip=0`;
return fetchWithRetry(url, { method: "GET", headers: this.headers }).then(res => res.json());
  }

  async getProcessDefData(): Promise<ProcessDefResponse>  {
    const url =  `${config.apiBase}/sapdmfndpemonitoring/~b1235d5c-0673-4db2-ba94-8f963f23b7cc~/dim/destinations/PE/api/v1/repository/processDefinitions?sort=sfdName%20asc&sort=procDefName%20asc&sort=sfdVersion%20desc`;
return fetchWithRetry(url, { method: "GET", headers: this.headers }).then(res => res.json());
  }


  private generateApiUrl(top: number = 1, ppdName: string = ''): string {
    const topQuery = `&$top=${top}`;
    const ppdNameQuery = ppdName ? `(name%20eq%20%27${ppdName}%27)` : ``;
    const skipQuery = "&$skip=0";
    const orderByQuery = "&$orderby=name%20asc";
  
    const filterOptions: Record<string, boolean> = {
      DRAFT: false,
      MODIFIED: false,
      SUBMITTED: false,
      DEPLOYED: true,
      MARKEDFORDELETION: false,
      FAILED: false,
    };
  
    const selectedStatuses = Object.entries(filterOptions)
      .filter(([_, isSelected]) => isSelected)
      .map(([status]) => `status%20eq%20%27${status}%27`)
      .join("%20or%20");
  
    const filterQuery = 
      `&$filter=(${selectedStatuses})%20and%20` +
      `${ppdNameQuery ? ppdNameQuery + '%20and%20' : ''}` +
      `(substringof(tolower%28%27%27%29,tolower(name))%20or%20` +
      `substringof(tolower%28%27%27%29,tolower(shortText)))`;
    const searchQuery = "&search-focus=name&search=";
    const expandQuery = "&$expand=Label";
    const inlineCountQuery = "&$inlinecount=allpages";
  
    return (
      Bun.env.SAP_DM_BASE_URL +
      `/sapdmdmiproductionProcessDesigner/${Bun.env.SAP_DM_TENANT_ID}/dmi/cdt/v1.0/odata/ShopFloors?$format=json` +
      skipQuery +
      (top > 0 ? topQuery : "") +
      orderByQuery +
      filterQuery +
      searchQuery +
      expandQuery +
      inlineCountQuery
    );
  }
  
  private getPPDBaseUrl(id: string): string {
    return `${config.apiBase}/sapdmdmiproductionProcessDesigner/${config.tenantId}/dmi/cdt/shopFloors/${id}/harmonizedOverView?forImport=false`;
  }

}
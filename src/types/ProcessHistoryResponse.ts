export interface ProcessHistoryItem {
  procInstId: string;
  level: number;
  procInstName: string;
  startTime: string;
  endTime: string;
  failureOccurredTime?: string;
  procStatus: string;
  sfdNameAndVersion: string;
  procDefId: string;
  duration: number;
  triggerFrom: string;
  procDefKey: string;
  sourceName?: string;
  sourceType: string;
  boosterMode: number;
  ppdDisplayName: string;
  procDisplayName: string;
  label: string;
}

export interface ProcessHistoryResponse {
  content: ProcessHistoryItem[];
  totalElements: number;
  running: number;
  failed: number;
  completedWithError: number;
  completed: number;
  terminated: number;
  rootCount: number;
}


export interface ProcessDefResponse {
  content: ProcessDefItem[];
  totalElements: number;
  pageNumber: number;
  pageSize: number;
}

export interface ProcessDefItem {
  procDefId: string;
  procDefName: string;
  description: string;
  sfdName: string;
  sfdVersion: string;
  ppdDescription: string;
  deployedTime: string;
  procDisplayName: string;
  ppdDisplayName: string;
}
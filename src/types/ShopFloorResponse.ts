export interface ShopFloorResponse {
    id: string;
    name: string;
    shortText: string;
    description: string;
    status: string;
    version: string;
    optLock: number;
    activationGroupId: string;
    modified: number;
    created: number;
    pfs: ShopFloorProcessFlow[];
    workGroups: any[]; // If structure is known, replace `any[]` with the correct type
    users: User[];
    labels: Label[];
    active: boolean;
  }
  
  export interface ShopFloorProcessFlow {
    id: string;
    name: string;
    shortText: string;
    description: string;
    version: string;
    status: string;
    shopFloorId: string;
    type: string;
    modified: number;
    runtime: any[]; // Replace `any[]` with the correct type if more details are available
    params: any[]; // Replace `any[]` with the correct type if more details are available
    triggerServices: any[]; // Replace `any[]` with the correct type if more details are available
    subProcessFlows: any[]; // Replace `any[]` with the correct type if more details are available
    visibleCrossRuntime: boolean;
    published: boolean;
    publishStatus: string | null;
    expired: boolean;
    unBind: boolean;
  }
  
  export interface User {
    id: string;
    userName: string;
  }
  
  export interface Label {
    id: string;
    name: string;
    shopFloorId: string;
  }
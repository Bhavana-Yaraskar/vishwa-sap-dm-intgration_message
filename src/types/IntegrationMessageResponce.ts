export interface IntegrationMessage {
      id: string;
      messageNumber: string;
      dmePlant: string;
      eventType:string;
      businessObjectIdentifier:string;
      overallStatus:string;
      integrationStatus:string;
      sourceSystem:string;
      targetSystem:string;
      correlationId:string;
      direction	:string;
      createdOn:string;
      createdBy:string;
      modifiedOn:string;
      version:number;
      startedAt:string;
      lastUpdatedAt:string;
      duration:number;
      items:item[];
}

export interface IntegrationMessageResponce {
        odatacount: number;
        value: IntegrationMessage[];
}

export interface item {
        eventType: string;
        status: string;
        id: string;
        cpiCorrelationId: string;
        requestId: string;
}
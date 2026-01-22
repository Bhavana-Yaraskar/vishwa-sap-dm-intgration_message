export interface ProcessFlow {
    id: string;
    name: string;
    shortText?: string;
    description?: string;
    version: string;
    content?: string;
    componentDtos: ComponentDto[];
    variableDtos: any[];
    inUsedPids: any[];
    params: Param[];
    podConnectives: PodConnective[];
    optLock: number;
    shopFloorId: string;
    status: string;
    publishStatus: string;
    createdBy: string;
    modified: number;
    registryKey: string;
    serviceId: string;
    metadataId: string;
    type: string;
    serviceLibItems: ServiceLibItem[];
    runtime: Runtime;
    triggerServices: any[];
    errorCodes: ErrorCode[];
    published: boolean;
    visibleCrossRuntime: boolean;
    eabmEnabled: boolean;
    expired: boolean;
    unBind: boolean;
}

export interface ComponentDto {
    id?: string;
    name?: string;
    stepName?: string;
    type?: string;
    description?: string;
    content?: string;
    action?: string | null;
    status?: string | null;
    retryTimes?: number | null;
    interval?: number | null;
    destination?: string | null;
    pfId?: string;
    associatedPfId?: string | null;
    associatedPfVersion?: string | null;
    associatedPfRegistryKey?: string | null;
    associatedPfRuntime?: string | null;
    expression?: string | null;
    contextInfo?: string | null;
    params?: Param[];
    providerId?: string | null;
    serviceId?: string | null;
    mmServiceVersion?: number;
    metadataId?: string | null;
    newMetadataId?: string | null;
    selectedTriggerService?: any | null;
    serviceMetadataDto?: any | null;
    podConn?: PodConnective | null;
    podConnId?: string | null;
    podPluginKey?: string | null;
    webServer?: WebServer | null;
    compatibilityMode?: string;
    clientProxyId?: string | null;
    outputContentDataType?: string | null;
    webServerId?: string | null;
    contentType?: string | null;
    accept?: string | null;
    retryErrorCode?: any[];
}

export interface Param {
    id?: string;
    name?: string;
    type?: string;
    status?: string | null;
    componentType?: string;
    required?: boolean;
    dataType?: string;
    category?: string;
    inType?: string | null;
    value?: string | null;
    assignToVarName?: string | null;
    format?: string | null;
    assignToVar?: string | null;
    component_id?: string | null;
    equipmentId?: string | null;
    indicatorId?: string | null;
    templateId?: string | null;
    indicatorGroupId?: string | null;
    assetId?: string | null;
    referenceName?: string | null;
    referencePathId?: string | null;
    structureToAssetTypePathId?: string | null;
    pfId?: string;
    templateName?: string | null;
    schemaRef?: string | null;
    schemaName?: string | null;
    expression?: string | null;
    contentType?: string | null;
    variables?: any[];
    serviceId?: string | null;
    variableId?: string | null;
    variableVersion?: string | null;
}

export interface PodConnective {
    id: string;
    name: string;
    podType: string;
    conditions: Condition[];
    processFlowId: string;
}

export interface Condition {
    id: string;
    name: string;
    value: string;
    dataType: string;
    required: boolean;
    browseType: string;
    podConnId: string;
}

export interface ServiceLibItem {
    id: string;
    refId: string;
    refVersion: string;
    metadataId: string | null;
    podPluginKey: string | null;
    webServerId: string;
    category: string;
    categoryDesc: string;
    processFlowId: string;
    name: string | null;
    displayName: string | null;
    imagePath: string | null;
    subItems: any | null;
    asService: boolean;
    serviceProviderType: string | null;
    pcoProviderType: string | null;
}

export interface Runtime {
    id: string;
    ref: string;
    type: string;
    name: string;
    webServerId: string;
    webServerType: string;
    webServerName: string | null;
    pcoVersion: string | null;
    systemType: string | null;
    deviceId: string | null;
}

export interface ErrorCode {
    id: string;
    errorCode: string;
    shopFloorId: string;
    defaultMessage: string;
    optLock: number;
}

export interface WebServer {
    id?: string;
    name?: string;
    type?: string;
    url?: string;
    deviceStatus?: string;
    createdAt?: number;
    changedAt?: number;
}
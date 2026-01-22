import type { Database } from "bun:sqlite";
import type { ProcessFlow, ComponentDto, ShopFloorResponse, ProcessHistoryResponse,ProcessHistoryItem, IntegrationMessageResponce, IntegrationMessage } from "$types";

export function insertShopFloorRecord(db: Database, resp: ShopFloorResponse) {
    const stmt = db.query(`
        INSERT INTO shopFloor (
            id, name, shortText, description, status,
            version, optLock, activationGroupId,
            modified, created, active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
        resp.id,
        resp.name,
        resp.shortText,
        resp.description,
        resp.status,
        resp.version,
        resp.optLock,
        resp.activationGroupId,
        resp.modified,
        resp.created,
        resp.active
    );
}

export function insertintegrationMessageRecord(db: Database, resp: IntegrationMessage) {
    const stmt = db.query(`
        INSERT INTO integrationMessage (
            id, messageNumber, dmePlant, eventType, businessObjectIdentifier,
            overallStatus, lastUpdatedAt, createdOn,
            createdBy,version
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
        validateValue(resp.id),
        validateValue(resp.messageNumber),
        validateValue(resp.dmePlant),
        validateValue(resp.eventType),
        validateValue(resp.businessObjectIdentifier),
        validateValue(resp.overallStatus),
        validateValue(resp.lastUpdatedAt),
        validateValue(resp.createdOn),
        validateValue(resp.createdBy),
        validateValue(resp.version)
    );
}

export function insertProcessFlowRecord(db: Database, resp: ProcessFlow) {
    const stmt = db.query(`
        INSERT INTO processFlow (
            id, name, shortText, description, version, content,
            optLock, shopFloorId, status, publishStatus, createdBy,
            modified, registryKey, serviceId, metadataId, type,
            published, visibleCrossRuntime, eabmEnabled, expired, unBind
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
        resp.id,
        resp.name,
        resp.shortText ?? null,
        resp.description ?? null,
        resp.version ?? null,
        resp.content ?? null,
        resp.optLock,
        resp.shopFloorId,
        resp.status,
        resp.publishStatus ?? null,
        resp.createdBy ?? null,
        resp.modified,
        resp.registryKey ?? null,
        resp.serviceId ?? null,
        resp.metadataId ?? null,
        resp.type ?? null,
        resp.published ?? null,
        resp.visibleCrossRuntime ?? null,
        resp.eabmEnabled ?? null,
        resp.expired ?? null,
        resp.unBind ?? null
    );
}

export function insertComponentRecord(db: Database, resp: ComponentDto) {
    const stmt = db.query(`
        INSERT INTO components (
            id, name, stepName, type, description, content, action, status,
            retryTimes, interval, destination, pfId, associatedPfId,
            associatedPfVersion, associatedPfRegistryKey, associatedPfRuntime,
            expression, providerId, serviceId, mmServiceVersion, metadataId,
            newMetadataId, selectedTriggerService, serviceMetadataDto, podConn,
            podConnId, podPluginKey, webServer, compatibilityMode, clientProxyId,
            outputContentDataType, webServerId, contentType, accept
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
        validateValue(resp.id),
        validateValue(resp.name),
        validateValue(resp.stepName),
        validateValue(resp.type),
        validateValue(resp.description),
        validateValue(resp.content),
        validateValue(resp.action),
        validateValue(resp.status),
        validateValue(resp.retryTimes),
        validateValue(resp.interval),
        validateValue(resp.destination),
        validateValue(resp.pfId),
        validateValue(resp.associatedPfId),
        validateValue(resp.associatedPfVersion),
        validateValue(resp.associatedPfRegistryKey),
        validateValue(resp.associatedPfRuntime),
        validateValue(resp.expression),
        validateValue(resp.providerId),
        validateValue(resp.serviceId),
        validateValue(resp.mmServiceVersion),
        validateValue(resp.metadataId),
        validateValue(resp.newMetadataId),
        validateValue(resp.selectedTriggerService),
        validateValue(resp.serviceMetadataDto),
        validateValue(resp.podConn),
        validateValue(resp.podConnId),
        validateValue(resp.podPluginKey),
        validateValue(resp.webServer),
        validateValue(resp.compatibilityMode),
        validateValue(resp.clientProxyId),
        validateValue(resp.outputContentDataType),
        validateValue(resp.webServerId),
        validateValue(resp.contentType),
        validateValue(resp.accept)
    );
}

export function insertProcessHistoryRecord(db: Database, resp: ProcessHistoryItem,ppdId:string) {
    const stmt = db.query(`
        INSERT INTO processHistory (
            procInstId,level,procInstName,startTime,endTime,failureOccurredTime,procStatus,sfdNameAndVersion,procDefId,duration,triggerFrom,procDefKey,sourceName,sourceType,boosterMode,ppdDisplayName,procDisplayName,label
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?, ?, ?, ?,?)
    `);

    stmt.run(
        validateValue(resp.procInstId),
		   validateValue(resp.level),
		   validateValue(resp.procInstName),
           validateValue(resp.startTime),
           validateValue(resp.endTime),
           validateValue(resp.failureOccurredTime),
           validateValue(resp.procStatus),
           validateValue(resp.sfdNameAndVersion),
           validateValue(resp.procDefId),
           validateValue(resp.duration),
           validateValue(resp.triggerFrom),
           validateValue(resp.procDefKey),
           validateValue(ppdId),
           validateValue(resp.sourceType),
           validateValue(resp.boosterMode),
           validateValue(resp.ppdDisplayName),
           validateValue(resp.procDisplayName),
           validateValue(resp.label)
    );
}
function validateValue(value: any): string | number | boolean | null {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return value;
    }
    if (typeof value === "object" && value.toString) {
        return value.toString();
    }
    console.warn(`Unexpected value type: ${typeof value}. Defaulting to null.`);
    return null;
}
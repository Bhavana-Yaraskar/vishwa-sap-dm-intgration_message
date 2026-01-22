-- CREATE TABLE IF NOT EXISTS shopFloor (
--   id TEXT PRIMARY KEY,
--   name TEXT NOT NULL,
--   shortText TEXT,
--   description TEXT,
--   status TEXT,
--   version TEXT,
--   optLock INTEGER,
--   activationGroupId TEXT,
--   modified INTEGER,  -- Unix-Timestamp (ms since epoch)
--   created INTEGER,    -- Unix-Timestamp (ms since epoch)
--   active BOOLEAN
-- );

-- CREATE TABLE IF NOT EXISTS processFlow (
--   id TEXT PRIMARY KEY,
--   name TEXT NOT NULL,
--   shortText TEXT,
--   description TEXT,
--   version TEXT,
--   content TEXT,  -- XML-Inhalt als TEXT
--   optLock INTEGER,
--   shopFloorId TEXT REFERENCES ppd(id),
--   status TEXT,
--   publishStatus TEXT, -- kann auch NULL sein
--   createdBy TEXT,
--   modified INTEGER,
--   registryKey TEXT,
--   serviceId TEXT,
--   metadataId TEXT,
--   type TEXT,
--   published BOOLEAN,
--   visibleCrossRuntime BOOLEAN,
--   eabmEnabled BOOLEAN,
--   expired BOOLEAN,
--   unBind BOOLEAN
-- );

-- CREATE TABLE IF NOT EXISTS components (
--   id TEXT PRIMARY KEY,
--   name TEXT NOT NULL,
--   stepName TEXT,
--   type TEXT,
--   description TEXT,
--   content TEXT,
--   action TEXT,
--   status TEXT,
--   retryTimes INTEGER,
--   interval INTEGER,
--   destination TEXT,
--   pfId TEXT REFERENCES processFlow(id),
--   associatedPfId TEXT,
--   associatedPfVersion TEXT,
--   associatedPfRegistryKey TEXT,
--   associatedPfRuntime TEXT,
--   expression TEXT,
--   providerId TEXT,
--   serviceId TEXT,
--   mmServiceVersion INTEGER,
--   metadataId TEXT,
--   newMetadataId TEXT,
--   selectedTriggerService TEXT,
--   serviceMetadataDto TEXT,
--   podConn TEXT,
--   podConnId TEXT,
--   podPluginKey TEXT,
--   webServer TEXT,
--   compatibilityMode TEXT,
--   clientProxyId TEXT,
--   outputContentDataType TEXT,
--   webServerId TEXT,
--   contentType TEXT,
--   accept TEXT
-- );


-- CREATE TABLE IF NOT EXISTS processHistory (
--   procInstId TEXT,
--   level INTEGER,
--   procInstName TEXT,
--   startTime TEXT,
--   endTime TEXT,
--   failureOccurredTime TEXT,
--   procStatus TEXT,
--   sfdNameAndVersion TEXT,
--   procDefId TEXT,
--   duration INTEGER,
--   triggerFrom TEXT,
--   procDefKey TEXT,
--   sourceName TEXT,
--   sourceType TEXT,
--   boosterMode INTEGER,
--   ppdDisplayName TEXT,
--   procDisplayName TEXT,
--   label TEXT
-- )


CREATE TABLE IF NOT EXISTS integrationMessage (
  id TEXT PRIMARY KEY,
  messageNumber TEXT,
  dmePlant TEXT,
  eventType TEXT,
  businessObjectIdentifier TEXT,
  overallStatus TEXT,
  lastUpdatedAt TEXT,
  createdOn TEXT,
  createdBy TEXT,
  version INTEGER
)
import { config } from "$config";

export const queries: Record<string, string> = {
    shopFloor: `
    SELECT 
        id, name, shortText, description,
        status, version, modified, created, active
    FROM shopFloor;`,
    processFlow: `
    SELECT 
        id, name, shortText, description, 
        version, 
        -- content, 
        shopFloorId, status,
        createdBy, modified 
    FROM processFlow;`,
    components: `
    SELECT 
        id, name, stepName, type, description, content, 
        pfId
    FROM components;`,
    componentCount: `
        SELECT
            CASE
                WHEN LOWER(shopFloor.shortText) LIKE '%lop1%' THEN 'LoP1'
                WHEN LOWER(shopFloor.shortText) LIKE '%7260%' THEN 'LoP2'
                WHEN LOWER(shopFloor.shortText) LIKE '%lop2%' THEN 'LoP2'
                WHEN LOWER(shopFloor.shortText) LIKE '%brkp%' THEN 'BrkP'
                WHEN LOWER(shopFloor.shortText) LIKE '%swp%' THEN 'SwP'
                WHEN LOWER(shopFloor.shortText) LIKE '%horp%' THEN 'HorP'
                WHEN LOWER(shopFloor.shortText) LIKE '%quep%' THEN 'QueP'
                WHEN LOWER(shopFloor.shortText) LIKE '%bup%' THEN 'BuP'
                ELSE 'Other'
            END AS plant,
            concat(
                'HYPERLINK("${config.apiBase}${config.ppd_link}',
                shopFloor.id,
                '", "',
                shopFloor.shortText,
                '")') AS 'PPD',
            processFlow.shortText AS "Cloud Process",
            processFlow.createdBy AS responsible,
            COUNT(components.id) AS "Components Count",
            SUM(CASE WHEN components.type = 'ScriptTask' THEN 1 ELSE 0 END) AS "thereof ScriptTask",
            SUM(
            CASE 
                WHEN components.type = 'ScriptTask' AND components.content IS NOT NULL 
                THEN LENGTH(REPLACE(components.content, '\n', '☃')) - LENGTH(REPLACE(REPLACE(components.content, '\n', '☃'), '☃', '')) + 1
            ELSE NULL
            END) AS "Lines of Code"
        FROM shopFloor 
        LEFT OUTER JOIN processFlow 
            ON shopFloor.id == processFlow.shopFloorId
        LEFT JOIN components ON components.pfId = processFlow.id
        GROUP BY shopFloor.shortText, processFlow.name;
    `,
    lines_of_code: `
        SELECT 
            CASE
                WHEN LOWER(shopFloor.shortText) LIKE '%lop1%' THEN 'LoP1'
                WHEN LOWER(shopFloor.shortText) LIKE '%7260%' THEN 'LoP2'
                WHEN LOWER(shopFloor.shortText) LIKE '%lop2%' THEN 'LoP2'
                WHEN LOWER(shopFloor.shortText) LIKE '%brkp%' THEN 'BrkP'
                WHEN LOWER(shopFloor.shortText) LIKE '%swp%' THEN 'SwP'
                WHEN LOWER(shopFloor.shortText) LIKE '%horp%' THEN 'HorP'
                WHEN LOWER(shopFloor.shortText) LIKE '%quep%' THEN 'QueP'
                WHEN LOWER(shopFloor.shortText) LIKE '%bup%' THEN 'BuP'
                ELSE 'Other'
            END AS plant,
            concat(
                'HYPERLINK("${config.apiBase}${config.ppd_link}',
                shopFloor.id,
                '", "',
                shopFloor.shortText,
                '")') AS 'PPD',
            shopFloor.description AS "PPD-Description",
            shopFloor.version,
            pf.shortText AS "Cloud Process",
            pf.createdBy AS responsible,
            c.stepName AS "Step Name",
            concat(shopFloor.shortText, "/", pf.shortText, "/", c.stepName) AS "combinedCloudProcessStepName",
            c.name AS "Component Name",
            c.description AS "Component Description",
            c.type AS "Component Type",
            CASE 
                WHEN c.type = 'ScriptTask' AND c.content IS NOT NULL 
                THEN LENGTH(REPLACE(c.content, '\n', '☃')) - LENGTH(REPLACE(REPLACE(c.content, '\n', '☃'), '☃', '')) + 1
                ELSE NULL
            END AS "Lines of Code"
        FROM components c
        LEFT JOIN processFlow pf ON c.pfId = pf.id
        LEFT JOIN shopFloor ON pf.shopFloorId = shopFloor.id
        ORDER BY shopFloor.shortText, pf.name, c.stepName, c.name;
    `,
    scriptTaskExport: 
    `
    SELECT 
        CASE
            WHEN LOWER(shopFloor.shortText) LIKE '%lop1%' THEN 'LoP1'
            WHEN LOWER(shopFloor.shortText) LIKE '%7260%' THEN 'LoP2'
            WHEN LOWER(shopFloor.shortText) LIKE '%lop2%' THEN 'LoP2'
            WHEN LOWER(shopFloor.shortText) LIKE '%brkp%' THEN 'BrkP'
            WHEN LOWER(shopFloor.shortText) LIKE '%swp%' THEN 'SwP'
            WHEN LOWER(shopFloor.shortText) LIKE '%horp%' THEN 'HorP'
            WHEN LOWER(shopFloor.shortText) LIKE '%quep%' THEN 'QueP'
            WHEN LOWER(shopFloor.shortText) LIKE '%bup%' THEN 'BuP'
            ELSE 'Other'
        END AS plant,
        concat(
            'HYPERLINK("${config.apiBase}${config.ppd_link}',
            shopFloor.id,
            '", "',
            shopFloor.shortText,
            '")') AS 'PPD',
        shopFloor.shortText AS ppdName,
        processFlow.shortText AS process,
        processFlow.createdBy AS responsible,
        components.stepName AS stepName,
        components.type AS componentType,
        components.id,
        components.content
    FROM shopFloor 
    LEFT JOIN processFlow ON processFlow.shopFloorId = shopFloor.id
    LEFT JOIN components ON processFlow.id = components.pfId
    WHERE components.type = 'ScriptTask' 
        AND components.content IS NOT NULL
    ORDER BY 
        LENGTH(REPLACE(components.content, '\n', '☃')) 
        - LENGTH(REPLACE(REPLACE(components.content, '\n', '☃'), '☃', '')) + 1 DESC
    ;
    `
}
import { Database } from "bun:sqlite";
import type { IDataRepository } from "./interfaces/IDataRepository";
import schema from "$db/schema.sql" with { type: "text"};
import deleteData from "$db/queries/deleteData.sql" with {type: "text"};
import { insertComponentRecord, insertProcessFlowRecord, insertShopFloorRecord, insertProcessHistoryRecord, insertintegrationMessageRecord } from "./sqlite/dbInserts";
import type { ProcessFlow, ProcessHistoryResponse, ShopFloorResponse, IntegrationMessageResponce } from "$types";
import { config } from "$config";

export class SQLiteRepository implements IDataRepository {
  private db: Database;
  
  constructor(dbPath = config.dbPath) {
    this.db = new Database(dbPath);
  }

  async initialize(): Promise<void> {
    this.db.exec(deleteData);
    this.db.exec(schema);
  }

  async purgeData(): Promise<void> {
    console.log("deleting data in SQLite");
    this.db.exec(deleteData);
  }
  
  async saveShopFloorData(data: ShopFloorResponse): Promise<void> {
    insertShopFloorRecord(this.db, data);
  }

  async saveintegrationmessageData(data: IntegrationMessageResponce): Promise<void> {
    //insertintegrationMessageRecord(this.db, data.value);
     data.value.forEach(IntMessage => {
      insertintegrationMessageRecord(this.db, IntMessage);
    });
  }

  async saveProcessHistoryData(data: ProcessHistoryResponse,ppdId:string): Promise<void> {
    if (!data.content || data.content.length === 0) {
      console.log("No process history data to save.");
      return;
    }
    else{
        const dataCount = Number(Bun.env.MPP_DATA_COUNT || 10); // default to 10 if not set
        const top5 = data.content.slice(0,dataCount);    
        const totalDuration = top5.reduce((sum, item) => sum + item.duration, 0);
        const averageDuration = totalDuration / top5.length;
        //console.log("average :" + averageDuration);
        top5.forEach(processHistory => {
        insertProcessHistoryRecord(this.db, processHistory,ppdId);
    });
    }
   
    //insertProcessHistoryRecord(this.db, data);
  }
  
  async saveProcessFlow(data: ProcessFlow): Promise<void> {
    // if (data.id == null) {
    //   console.error("null-data:" + data);
    //   console.error("null-data:" + JSON.stringify(data));
    //   return;
    // }
    insertProcessFlowRecord(this.db, data);
    data.componentDtos.forEach(component => {
      insertComponentRecord(this.db, component);
    });
  }
  
  async close(): Promise<void> {
    this.db.close();
  }
}
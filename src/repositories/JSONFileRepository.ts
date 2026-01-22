import type { IDataRepository } from "./interfaces/IDataRepository";
import type { ShopFloorResponse, ProcessFlow, ProcessHistoryResponse, IntegrationMessageResponce } from "$types";
import { config } from "$config";
import { writeJsonToFile } from "$utils";

export class JSONFileRepository implements IDataRepository {
    private path: string;

    constructor(filePath = config.outputDir){
        this.path = filePath
    }

    async initialize(): Promise<void> {
        return;
    }

    async saveShopFloorData(data: ShopFloorResponse): Promise<void> {
        writeJsonToFile(`${this.path}/${data.shortText}/_PPD.json`, data)
    }

     async saveintegrationmessageData(data: IntegrationMessageResponce): Promise<void> {
        writeJsonToFile(`${this.path}/${data.messageNumber}/_PPD.json`, data)
    }

    async saveProcessFlow(data: ProcessFlow, shopFloorName: string): Promise<void> {
        writeJsonToFile(`${this.path}/${shopFloorName}/${data.shortText}.json`, data)
        // data.componentDtos.forEach(component => {
        //     writeJsonToFile(`${this.path}/${data.shortText}/${component.id}.json`, data)
        // });
    }

    //need to impliment, even if not used
    async saveProcessHistoryData(data: ProcessHistoryResponse): Promise<void> {
        if (data.content.length !== 0) {
        writeJsonToFile(`${this.path}/${data.content[0].procInstName}/_PPD.json`, data)
        }
    }
    

    async purgeData(): Promise<void> {
        // not necessary to really purge as
        // writeJsonToFile(...) overwrites data if existing
        return;
    }

    async close(): Promise<void> {
        return;
    }
}
// --- preload.ts (виправлений) ---
import { contextBridge, ipcRenderer } from "electron";
import { RecordData } from "../core/types";

type CreateField = {
    name: string;
    type: string;
    isRequired: boolean;
    maxLength?: number;
    enumValues?: string[];
};

contextBridge.exposeInMainWorld("api", {
    createTable: (name: string, fields: CreateField[]) =>
        ipcRenderer.invoke("create-table", { name, fields }),

    listTables: (): Promise<string[]> =>
        ipcRenderer.invoke("list-tables"),

    getTableSchema: (tableName: string): Promise<any[]> =>
        ipcRenderer.invoke("get-table-schema", tableName),

    getRecords: (tableName: string): Promise<any[]> =>
        ipcRenderer.invoke("get-records", tableName),

    addRecord: (tableName: string, data: RecordData): Promise<any> =>
        ipcRenderer.invoke("add-record", { tableName, data }),

    sortTable: (tableName: string, fieldName: string, asc: boolean): Promise<boolean> =>
        ipcRenderer.invoke("sort-table", { tableName, fieldName, asc }),

    filterTable: (
        tableName: string,
        fieldName: string,
        operator: string,
        value: unknown
    ): Promise<any[]> =>
        ipcRenderer.invoke("filter-table", { tableName, fieldName, operator, value }),

    saveDatabase: (): Promise<any> =>
        ipcRenderer.invoke("save-database"),

    loadDatabase: (): Promise<any> =>
        ipcRenderer.invoke("load-database"),
});

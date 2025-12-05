import { contextBridge, ipcRenderer } from "electron";
import { FieldType } from "../core/fieldType";
import { RecordData } from "../core/types";

contextBridge.exposeInMainWorld("api", {
    createTable: (name: string, fields: { name: string; type: FieldType; isRequired: boolean }[]) =>
        ipcRenderer.invoke("create-table", { name, fields }),

    listTables: () => ipcRenderer.invoke("list-tables"),

    getRecords: (tableName: string) => ipcRenderer.invoke("get-records", tableName),

    addRecord: (tableName: string, data: RecordData) =>
        ipcRenderer.invoke("add-record", { tableName, data }),

    sortTable: (tableName: string, fieldName: string, asc: boolean) =>
        ipcRenderer.invoke("sort-table", { tableName, fieldName, asc }),

    filterTable: (tableName: string, fieldName: string, operator: string, value: unknown) =>
        ipcRenderer.invoke("filter-table", { tableName, fieldName, operator, value }),

    saveDatabase: () => ipcRenderer.invoke("save-database"),
    loadDatabase: () => ipcRenderer.invoke("load-database"),
});

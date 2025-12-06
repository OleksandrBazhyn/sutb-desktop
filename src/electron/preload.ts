// src/electron/preload.ts
import { contextBridge } from "electron";
import { RecordData } from "../core/types";

type CreateField = {
  name: string;
  type: string;
  isRequired: boolean;
  maxLength?: number;
  enumValues?: string[];
};

const BASE_URL = "http://localhost:3000";

async function jsonFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error ?? `HTTP error ${res.status}`);
  }
  return data;
}

contextBridge.exposeInMainWorld("api", {
  createTable: (name: string, fields: CreateField[]) =>
    jsonFetch(`${BASE_URL}/tables`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, fields }),
    }),

  listTables: () =>
    jsonFetch(`${BASE_URL}/tables`),

  getTableSchema: (tableName: string) =>
    jsonFetch(`${BASE_URL}/tables/${tableName}/schema`),

  getRecords: (tableName: string) =>
    jsonFetch(`${BASE_URL}/tables/${tableName}/records`),

  addRecord: (tableName: string, data: RecordData) =>
    jsonFetch(`${BASE_URL}/tables/${tableName}/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  sortTable: (tableName: string, fieldName: string, asc: boolean) =>
    jsonFetch(`${BASE_URL}/tables/${tableName}/sort`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fieldName, asc }),
    }),

  filterTable: (tableName: string, fieldName: string, operator: string, value: unknown) =>
    jsonFetch(`${BASE_URL}/tables/${tableName}/filter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fieldName, operator, value }),
    }),

  saveDatabase: () =>
    jsonFetch(`${BASE_URL}/database/save`, { method: "POST" }),

  loadDatabase: () =>
    jsonFetch(`${BASE_URL}/database/load`, { method: "POST" }),
});

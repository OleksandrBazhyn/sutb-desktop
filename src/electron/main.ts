// --- main.ts (повністю оновлений) ---
import { app, BrowserWindow, ipcMain, dialog } from "electron";
import * as path from "path";

import { Database } from "../core/database";
import { Field } from "../core/field";
import { fieldTypeFromString } from "../core/fieldType";
import { SimpleFilterExpression } from "../core/filters/SimpleFilterExpression";
import { RecordData } from "../core/types";
import { DatabaseStorage } from "../core/storage/DatabaseStorage";
import { Logger } from "../core/logger";

let mainWindow: BrowserWindow | null = null;
let db = new Database("LocalDB");

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1100,
        height: 750,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
        },
    });

    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
}

app.whenReady().then(() => {
    createWindow();
    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

ipcMain.handle("create-table", (event, args: { name: string; fields: any[] }) => {
    try {
        const { name, fields } = args;

        if (!name.trim()) throw new Error("Назва таблиці обов'язкова.");
        if (!fields || fields.length === 0) throw new Error("Має бути хоча б одне поле.");

        for (const f of fields) {
            if (!f.name || !f.name.trim()) throw new Error("Поле має мати назву.");
            if (!f.type) throw new Error("Поле має мати тип.");
            if (f.type === "enum" && (!f.enumValues || f.enumValues.length === 0))
                throw new Error("Enum-поле повинно мати хоча б одне значення.");
        }

        const realFields = fields.map(f => new Field(
            f.name,
            fieldTypeFromString(f.type),
            f.isRequired,
            f.maxLength,
            f.enumValues
        ));

        db.createTable(name, realFields);
        Logger.info(`Створено таблицю '${name}'`);
        return { success: true };
    } catch (err) {
        dialog.showErrorBox("Помилка створення", String(err));
        return { success: false, error: String(err) };
    }
});

ipcMain.handle("list-tables", () => db.listTables());

ipcMain.handle("get-table-schema", (_event, tableName: string) => {
    const table = db.getTable(tableName);
    return table.fields.map(f => ({
        name: f.name,
        type: f.type,
        isRequired: f.isRequired,
        maxLength: f.maxLength,
        enumValues: f.enumValues,
    }));
});

ipcMain.handle("get-records", (_event, tableName: string) => {
    const table = db.getTable(tableName);
    return table.records.map(r => ({
        id: r.id,
        data: Object.fromEntries(
            [...r.cells.entries()].map(([k, cell]) => [k, cell.value])
        )
    }));
});

ipcMain.handle("add-record", (_event, args: { tableName: string; data: RecordData }) => {
    const table = db.getTable(args.tableName);
    const rec = table.addRecord(args.data);
    return { id: rec.id };
});

ipcMain.handle("sort-table", (_event, args) => {
    const table = db.getTable(args.tableName);
    table.sortByField(args.fieldName, args.asc);
    return true;
});

ipcMain.handle("filter-table", (_event, args) => {
    const table = db.getTable(args.tableName);
    const expr = new SimpleFilterExpression(args.fieldName, args.operator, args.value);
    const filtered = table.filterByExpression(expr);

    return filtered.map(r => ({
        id: r.id,
        data: Object.fromEntries(
            [...r.cells.entries()].map(([k, cell]) => [k, cell.value])
        )
    }));
});

ipcMain.handle("save-database", async () => {
    const result = await dialog.showSaveDialog({
        title: "Зберегти БД",
        filters: [{ name: "JSON", extensions: ["json"] }]
    });

    if (result.canceled || !result.filePath) return { success: false };
    DatabaseStorage.save(db, result.filePath);
    return { success: true, file: result.filePath };
});

ipcMain.handle("load-database", async () => {
    const result = await dialog.showOpenDialog({
        title: "Відкрити БД",
        filters: [{ name: "JSON", extensions: ["json"] }],
        properties: ["openFile"]
    });

    if (result.canceled) return { success: false };

    try {
        const file = result.filePaths[0];
        db = DatabaseStorage.load(file);

        return {
            success: true,
            file,
            tables: db.listTables()
        };
    } catch (err) {
        dialog.showErrorBox("Помилка читання", "Файл не є валідною БД");
        return { success: false };
    }
});

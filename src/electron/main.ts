import { app, BrowserWindow, ipcMain } from "electron";
import * as path from "path";
import { Database } from "../core/database";
import { Field } from "../core/field";
import { FieldType } from "../core/fieldType";
import { SimpleFilterExpression } from "../core/filters/SimpleFilterExpression";
import { RecordData } from "../core/types";
import { DatabaseStorage } from "../core/storage/DatabaseStorage";
import { dialog } from "electron";


let mainWindow: BrowserWindow | null = null;
const db = new Database("LocalDB");

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 700,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
        },
    });

    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));

    mainWindow.on("closed", () => {
        mainWindow = null;
    });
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

/** IPC handlers — API між GUI та core */

// створити таблицю
ipcMain.handle("create-table", (_event, args: { name: string; fields: { name: string; type: FieldType; isRequired: boolean }[] }) => {
    const fields = args.fields.map(f => new Field(f.name, f.type, f.isRequired));
    const table = db.createTable(args.name, fields);
    return { name: table.name, fields: table.fields.map(f => ({ name: f.name, type: f.type, isRequired: f.isRequired })) };
});

// список таблиць
ipcMain.handle("list-tables", () => {
    return db.listTables();
});

// отримати записи таблиці
ipcMain.handle("get-records", (_event, tableName: string) => {
    const table = db.getTable(tableName);
    return table.records.map(r => ({
        id: r.id,
        data: Object.fromEntries(Array.from(r.cells.entries()).map(([k, cell]) => [k, cell.value])),
    }));
});

// додати запис
ipcMain.handle("add-record", (_event, args: { tableName: string; data: RecordData }) => {
    const table = db.getTable(args.tableName);
    const rec = table.addRecord(args.data);
    return { id: rec.id };
});

// відсортувати
ipcMain.handle("sort-table", (_event, args: { tableName: string; fieldName: string; asc: boolean }) => {
    const table = db.getTable(args.tableName);
    table.sortByField(args.fieldName, args.asc);
    return true;
});

// фільтрація (індивідуальна операція)
ipcMain.handle("filter-table", (_event, args: { tableName: string; fieldName: string; operator: string; value: unknown }) => {
    const table = db.getTable(args.tableName);
    const expr = new SimpleFilterExpression(args.fieldName, args.operator, args.value);
    const filtered = table.filterByExpression(expr);
    return filtered.map(r => ({
        id: r.id,
        data: Object.fromEntries(Array.from(r.cells.entries()).map(([k, cell]) => [k, cell.value])),
    }));
});

ipcMain.handle("save-database", async () => {
    const result: Electron.SaveDialogReturnValue = await dialog.showSaveDialog({
        title: "Зберегти базу даних",
        filters: [{ name: "JSON Files", extensions: ["json"] }]
    });

    if (result.canceled || !result.filePath) {
        return { success: false };
    }

    DatabaseStorage.save(db, result.filePath);

    return { success: true, file: result.filePath };
});

ipcMain.handle("load-database", async () => {
    const result: Electron.OpenDialogReturnValue = await dialog.showOpenDialog({
        title: "Відкрити базу даних",
        filters: [{ name: "JSON Files", extensions: ["json"] }],
        properties: ["openFile"]
    });

    if (result.canceled || result.filePaths.length === 0) {
        return { success: false };
    }

    const filePath = result.filePaths[0];

    const loaded = DatabaseStorage.load(filePath);

    db.tables = loaded.tables;
    db.name = loaded.name;

    return { success: true, database: loaded.serialize(), file: filePath };
});


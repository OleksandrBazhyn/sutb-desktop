"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../src/core/database");
const field_1 = require("../src/core/field");
const fieldType_1 = require("../src/core/fieldType");
test("Database can create and list tables", () => {
    const db = new database_1.Database("TestDB");
    db.createTable("users", [new field_1.Field("id", fieldType_1.FieldType.Integer, true)]);
    db.createTable("orders", [new field_1.Field("orderId", fieldType_1.FieldType.Integer, true)]);
    const tables = db.listTables();
    expect(tables).toContain("users");
    expect(tables).toContain("orders");
});

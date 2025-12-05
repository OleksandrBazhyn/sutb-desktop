"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const table_1 = require("../src/core/table");
const field_1 = require("../src/core/field");
const fieldType_1 = require("../src/core/fieldType");
test("Table validates record and throws on invalid data", () => {
    const table = new table_1.Table("users", [
        new field_1.Field("id", fieldType_1.FieldType.Integer, true),
        new field_1.Field("name", fieldType_1.FieldType.String, true, 10),
    ]);
    table.addRecord({ id: 1, name: "Alex" });
    expect(table.records.length).toBe(1);
    // неправильний тип для id
    expect(() => table.addRecord({ id: "abc", name: "Test" })).toThrow();
});

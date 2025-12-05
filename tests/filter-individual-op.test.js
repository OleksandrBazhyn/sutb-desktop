"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const table_1 = require("../src/core/table");
const field_1 = require("../src/core/field");
const fieldType_1 = require("../src/core/fieldType");
const SimpleFilterExpression_1 = require("../src/core/filters/SimpleFilterExpression");
test("Filter records by field with operator = (індивідуальна операція)", () => {
    const table = new table_1.Table("users", [
        new field_1.Field("id", fieldType_1.FieldType.Integer, true),
        new field_1.Field("name", fieldType_1.FieldType.String, true),
    ]);
    table.addRecord({ id: 1, name: "Alex" });
    table.addRecord({ id: 2, name: "Oleg" });
    table.addRecord({ id: 3, name: "Alex" });
    const expr = new SimpleFilterExpression_1.SimpleFilterExpression("name", "=", "Alex");
    const filtered = table.filterByExpression(expr);
    expect(filtered.length).toBe(2);
    const ids = filtered.map(r => r.id);
    expect(ids).toContain(1);
    expect(ids).toContain(3);
});

import { Table } from "../table";
import { Field } from "../field";
import { FieldType } from "../fieldType";
import { SimpleFilterExpression } from "../filters/SimpleFilterExpression";

test("Filter records by field with operator = (індивідуальна операція)", () => {
  const table = new Table("users", [
    new Field("id", FieldType.Integer, true),
    new Field("name", FieldType.String, true),
  ]);

  table.addRecord({ id: 1, name: "Alex" });
  table.addRecord({ id: 2, name: "Oleg" });
  table.addRecord({ id: 3, name: "Alex" });

  const expr = new SimpleFilterExpression("name", "=", "Alex");
  const filtered = table.filterByExpression(expr);

  expect(filtered.length).toBe(2);
  const ids = filtered.map(r => r.id);
  expect(ids).toContain(1);
  expect(ids).toContain(3);
});

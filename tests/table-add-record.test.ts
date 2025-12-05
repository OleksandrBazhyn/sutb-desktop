import { Table } from "../table";
import { Field } from "../field";
import { FieldType } from "../fieldType";

test("Table validates record and throws on invalid data", () => {
  const table = new Table("users", [
    new Field("id", FieldType.Integer, true),
    new Field("name", FieldType.String, true, 10),
  ]);

  table.addRecord({ id: 1, name: "Alex" });
  expect(table.records.length).toBe(1);

  // неправильний тип для id
  expect(() => table.addRecord({ id: "abc", name: "Test" })).toThrow();
});

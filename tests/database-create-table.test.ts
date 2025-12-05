import { Database } from "../database";
import { Field } from "../field";
import { FieldType } from "../fieldType";

test("Database can create and list tables", () => {
  const db = new Database("TestDB");
  db.createTable("users", [new Field("id", FieldType.Integer, true)]);
  db.createTable("orders", [new Field("orderId", FieldType.Integer, true)]);

  const tables = db.listTables();
  expect(tables).toContain("users");
  expect(tables).toContain("orders");
});

import { Table } from "./table"
import { Field } from "./field"

export class Database {
    public tables = new Map<string, Table>();

    constructor(public name: string) {}

    createTable(name: string, fields: Field[]): Table {
        if (this.tables.has(name)) {
            throw new Error(`Table "${name}" already exists.`);
        }
        const table = new Table(name, fields);
        this.tables.set(name, table);
        return table;
    }

    getTable(name: string): Table {
        const table = this.tables.get(name);
        if (!table) {
            throw new Error(`Table "${name}" not found.`);
        }
        return table;
    }

    listTables(): string[] {
        return Array.from(this.tables.keys());
    }

    serialize() {
        return {
            name: this.name,
            tables: [...this.tables.entries()].map(([name, table]) => ({
                name,
                fields: table.fields.map(f => ({
                name: f.name,
                type: f.type,
                isRequired: f.isRequired,
                maxLength: f.maxLength,
                enumValues: f.enumValues
            })),
            records: table.records.map(r => ({
                id: r.id,
                data: Object.fromEntries(
                    [...r.cells.entries()].map(([k, cell]) => [k, cell.value])
                )
            }))
            }))
        };
    }
}

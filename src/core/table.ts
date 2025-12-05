import { Field } from "./field"
import { Record } from "./record"
import { Cell } from "./cell"
import { ValidationFactory } from "./validators/validators"
import { SimpleFilterExpression } from "./filters/SimpleFilterExpression"
import { CompositeFilterExpression } from "./filters/CompositeFilterExpression"
import { RecordData } from "./types"

export class Table {
    public records: Record[] = [];
    private nextId = 1;

    constructor(
        public name: string,
        public fields: Field[]
    ) {}

    private validateRecord(data: RecordData): string[] {
        const errors: string[] = [];
        for (const field of this.fields) {
            const val = data[field.name];
            const validator = ValidationFactory.getValidator(field.type);
            const result = validator.validate(val, field);
            if (!result.isValid) {
                errors.push(...result.errors);
            }
        }
        return errors;
    }

    addRecord(data: RecordData): Record {
        const errors = this.validateRecord(data);
        if (errors.length > 0) {
            throw new Error(`Validation failed:\n${errors.join("\n")}`);
        }

        const cells = new Map<string, Cell>();
        for (const field of this.fields) {
            cells.set(field.name, new Cell(field, data[field.name]));
        }

        const record = new Record(this.nextId++, cells);
        this.records.push(record);
        return record;
    }

    sortByField(fieldName: string, asc = true): void {
        this.records.sort((a, b) => {
            const av = a.cells.get(fieldName)?.value as any;
            const bv = b.cells.get(fieldName)?.value as any;

            if (av === undefined || bv == undefined) return 0;

            if (av < bv) return asc ? -1 : 1;
            if (av > bv) return asc ? 1 : -1;
            return 0;
        });
    }

    filterByExpression(expr: SimpleFilterExpression | CompositeFilterExpression): Record[] {
        return this.records.filter(r => expr.matches(r));
    }
}

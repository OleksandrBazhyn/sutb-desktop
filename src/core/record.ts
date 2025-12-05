import { Cell } from "./cell";

export class Record {
    constructor(
        public id: number,
        public cells: Map<string, Cell>
    ) {}
}
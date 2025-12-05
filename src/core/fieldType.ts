export enum FieldType {
    Integer = "integer",
    Real = "real",
    Char = "char",
    String = "string",
    Enum = "enum",
    Email = "email",
}

export function fieldTypeFromString(value: string): FieldType {
    switch (value.toLowerCase()) {
        case "integer": return FieldType.Integer;
        case "real": return FieldType.Real;
        case "string": return FieldType.String;
        case "char": return FieldType.Char;
        case "email": return FieldType.Email;
        case "enum": return FieldType.Enum;
        default:
            throw new Error(`Unknown field type: ${value}`);
    }
}

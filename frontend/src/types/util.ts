export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  min?: number;
  step?: number;
}

type FieldType = "text" | "number" | "date" | "time" | "textarea";

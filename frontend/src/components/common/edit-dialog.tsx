/**
 * EditDialog - A reusable dialog/modal component for editing or creating entities.
 *
 * Props:
 * - open: Whether the dialog is open.
 * - onOpenChange: Callback to change open state.
 * - fields: Array of field configs (label, name, type, etc) to render as form inputs.
 * - initialData: Initial form data (object) or null for defaults.
 * - mutation: React Query mutation object for submitting form data.
 * - title: Dialog title.
 * - description: Optional dialog description.
 *
 * Usage:
 * Use for editing or creating resources with dynamic fields and mutation handling.
 * Shows loading spinner and disables inputs while mutation is pending.
 */
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldConfig } from "@/types/util";
import { Loader2 } from "lucide-react";
import { UseMutationResult } from "@tanstack/react-query";

/**
 * Props for EditDialog
 */
interface EditDialogProps<T> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fields: FieldConfig[];
  initialData: T | null;
  mutation: UseMutationResult<any, Error, T, unknown>;
  title: string;
  description?: string;
}

/**
 * EditDialog Component
 * Renders a dialog with dynamic form fields and handles mutation submission.
 */
export function EditDialog<T extends Record<string, any>>({
  open,
  onOpenChange,
  fields,
  initialData,
  mutation,
  title,
  description,
}: EditDialogProps<T>) {
  // If initialData is null, initialize with empty/default values from fields
  const getInitialFormData = () => {
    if (initialData) return initialData;
    // Build default object from fields
    const defaults: Record<string, any> = {};
    fields.forEach((field) => {
      if (field.type === "number") {
        defaults[field.name] = field.min ?? 0;
      } else {
        defaults[field.name] = "";
      }
    });
    return defaults as T;
  };

  const [formData, setFormData] = useState<T>(getInitialFormData());

  const { mutate, isPending, isSuccess } = mutation;

  useEffect(() => {
    setFormData(getInitialFormData());
  }, [initialData, fields]);

  // Close dialog on successful mutation
  useEffect(() => {
    if (isSuccess) {
      onOpenChange(false);
    }
  }, [isSuccess, onOpenChange]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="text-2xl font-bold ">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="text-gray-500">
              {description || "Edit the details below and click save to update."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {fields.map((field) => (
              <div key={field.name} className="grid gap-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                {field.type === "textarea" ? (
                  <Textarea
                    id={field.name}
                    name={field.name}
                    value={formData[field.name] ?? ""}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    required={field.required}
                    disabled={isPending}
                  />
                ) : (
                  <Input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={formData[field.name] ?? ""}
                    onChange={handleChange}
                    required={field.required}
                    placeholder={field.placeholder}
                    min={field.min}
                    step={field.step}
                    disabled={isPending}
                  />
                )}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </span>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

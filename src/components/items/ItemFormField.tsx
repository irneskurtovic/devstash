import { FieldError } from "@/components/auth/FieldError";
import { Label } from "@/components/ui/label";

interface ItemFormFieldProps {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}

// Label + input + error message, shared by the item create and edit forms.
export function ItemFormField({ id, label, error, children }: ItemFormFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

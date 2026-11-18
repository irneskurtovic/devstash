import { FieldError } from "@/components/auth/FieldError";
import { Label } from "@/components/ui/label";

interface ItemFormFieldProps {
  id: string;
  label: string;
  error?: string;
  // Optional control shown at the end of the label row, e.g. an AI button.
  action?: React.ReactNode;
  children: React.ReactNode;
}

// Label + input + error message, shared by the item create and edit forms.
export function ItemFormField({ id, label, error, action, children }: ItemFormFieldProps) {
  return (
    <div className="space-y-2">
      {action ? (
        <div className="flex min-h-6 items-center justify-between gap-2">
          <Label htmlFor={id}>{label}</Label>
          {action}
        </div>
      ) : (
        <Label htmlFor={id}>{label}</Label>
      )}
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

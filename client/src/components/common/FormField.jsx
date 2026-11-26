import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FormField = ({ id, label, error, ...inputProps }) => {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        className="h-11 rounded-band bg-card px-3"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField;

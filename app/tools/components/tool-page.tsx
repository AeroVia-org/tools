import { CircleAlert } from "lucide-react";
import { type ComponentType, type ReactNode } from "react";

import { Alert, AlertDescription } from "@packages/ui/components/ui/alert";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@packages/ui/components/ui/empty";
import { Field, FieldDescription, FieldLabel } from "@packages/ui/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@packages/ui/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { cn } from "@packages/ui/lib/utils";
import OpenSourceCard from "./open-source-card";
import Theory from "./theory";
import ToolTitle from "./tool-title";

export function ToolPage({ toolKey, children }: { toolKey: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <ToolTitle toolKey={toolKey} />

      <div className="grid min-w-0 grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(380px,1.1fr)]">
        {children}
      </div>

      <Theory toolKey={toolKey} />
      <OpenSourceCard />
    </div>
  );
}

function ToolPanel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("border-border bg-card min-w-0 rounded-lg border p-4 shadow-lg sm:p-6", className)}
      {...props}
    />
  );
}

export function ToolConsole(props: React.ComponentProps<"section">) {
  return <ToolPanel {...props} />;
}

export function ToolOutput(props: React.ComponentProps<"section">) {
  return <ToolPanel {...props} />;
}

export function ToolWide({ className, ...props }: React.ComponentProps<"section">) {
  return <ToolPanel className={cn("lg:col-span-2", className)} {...props} />;
}

export function ToolVisual({
  title,
  description,
  label,
  children,
  className,
}: {
  title: string;
  description?: string;
  label?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <h2 className="text-foreground min-w-0 text-base font-semibold">{title}</h2>
        {label && <div className="text-muted-foreground shrink-0 text-sm font-normal tabular-nums">{label}</div>}
      </div>
      {description && <p className="text-muted-foreground mt-1 text-sm font-normal">{description}</p>}
      <div className="mt-4 min-w-0">{children}</div>
    </div>
  );
}

export function ToolError({ message, className }: { message: string | null; className?: string }) {
  if (!message) return null;

  return (
    <Alert variant="destructive" className={cn("mt-5", className)}>
      <CircleAlert />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

export function ToolEmpty({ children }: { children: ReactNode }) {
  return (
    <Empty className="min-h-40">
      <EmptyHeader>
        <EmptyTitle>Waiting for valid inputs</EmptyTitle>
        <EmptyDescription>{children}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function ToolNumberField({
  id,
  label,
  unit,
  description,
  ...props
}: Omit<React.ComponentProps<"input">, "id" | "type"> & {
  id: string;
  label: string;
  unit?: string;
  description?: string;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupInput id={id} type="number" {...props} />
        {unit && (
          <InputGroupAddon align="inline-end">
            <InputGroupText>{unit}</InputGroupText>
          </InputGroupAddon>
        )}
      </InputGroup>
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  );
}

export function ToolQuantityField({
  id,
  label,
  unit,
  units,
  onUnitChange,
  description,
  ...props
}: Omit<React.ComponentProps<"input">, "id" | "type"> & {
  id: string;
  label: string;
  unit: string;
  units: Array<{ value: string; label: string }>;
  onUnitChange: (unit: string) => void;
  description?: string;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
        <InputGroup>
          <InputGroupInput id={id} type="number" {...props} />
        </InputGroup>
        <Select items={units} value={unit} onValueChange={(value) => value !== null && onUnitChange(value)}>
          <SelectTrigger aria-label={`${label} unit`} className="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {units.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  );
}

export function ToolMetrics({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid gap-x-5 gap-y-4 sm:grid-cols-2", className)} {...props} />;
}

export function ToolMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      {Icon && (
        <div className="bg-primary/10 text-primary mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md">
          <Icon className="size-4" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-muted-foreground text-sm">{label}</p>
        <p className="text-foreground mt-1 text-2xl font-semibold break-words tabular-nums">{value}</p>
        {detail && <p className="text-muted-foreground mt-1 text-sm">{detail}</p>}
      </div>
    </div>
  );
}

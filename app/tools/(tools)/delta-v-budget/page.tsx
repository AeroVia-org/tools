"use client";

import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaChartBar, FaEdit, FaGripVertical, FaRocket, FaSatellite, FaTrash } from "react-icons/fa";
import {
  calculateDeltaVBudget,
  createMissionPhase,
  getCommonDeltaVValues,
  MissionPhase,
} from "@packages/backend/tools/logic/delta-v-budget";
import { Field, FieldLabel } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { Input } from "@packages/ui/components/ui/input";
import { Button } from "@packages/ui/components/ui/button";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import { DeltaVBudgetVisualization } from "./visualization";

// Helper to format numbers with appropriate precision
const formatNumber = (num: number, decimals: number = 1): string => {
  if (isNaN(num)) return "N/A";
  return num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const phaseCategoryOptions: Array<{ value: MissionPhase["category"]; label: string }> = [
  { value: "launch", label: "Launch" },
  { value: "transfer", label: "Transfer" },
  { value: "orbital", label: "Orbital" },
  { value: "landing", label: "Landing" },
  { value: "other", label: "Other" },
];

function SortablePhaseItem({
  phase,
  badgeClassName,
  isDisabled,
  onToggle,
  onEdit,
  onRemove,
}: {
  phase: MissionPhase;
  badgeClassName: string;
  isDisabled: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition, isDragging } = useSortable({
    id: phase.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 20 : undefined }}
      className={`border-border rounded-lg border p-4 ${!phase.isEnabled ? "opacity-50" : ""} ${isDragging ? "bg-muted" : ""}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            ref={setActivatorNodeRef}
            type="button"
            className="text-muted-foreground hover:bg-accent rounded-md p-2"
            aria-label={`Reorder ${phase.name}`}
            disabled={isDisabled}
            {...attributes}
            {...listeners}
          >
            <FaGripVertical className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-foreground font-medium">{phase.name}</span>
              <span className={`rounded-full px-2 py-1 text-xs font-medium ${badgeClassName}`}>{phase.category}</span>
            </div>
            <div className="text-muted-foreground text-sm">
              {formatNumber(phase.deltaV)} m/s
              {phase.description && ` • ${phase.description}`}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggle}
            disabled={isDisabled}
            aria-pressed={phase.isEnabled}
          >
            {phase.isEnabled ? "On" : "Off"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEdit}
            disabled={isDisabled}
            aria-label={`Edit ${phase.name}`}
          >
            <FaEdit className="h-3 w-3" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRemove}
            disabled={isDisabled}
            aria-label={`Remove ${phase.name}`}
          >
            <FaTrash className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function DeltaVBudgetToolPage() {
  // State for mission phases
  const [phases, setPhases] = useState<MissionPhase[]>([]);
  const [editingPhase, setEditingPhase] = useState<MissionPhase | null>(null);
  const [isAddingPhase, setIsAddingPhase] = useState(false);

  // State for new phase form
  const [newPhaseName, setNewPhaseName] = useState("");
  const [newPhaseDeltaV, setNewPhaseDeltaV] = useState("");
  const [newPhaseCategory, setNewPhaseCategory] = useState<MissionPhase["category"]>("launch");
  const [newPhaseDescription, setNewPhaseDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Get common values for quick reference
  const commonValues = getCommonDeltaVValues();

  // Derived calculation from phases (no effect-driven state)
  const results = calculateDeltaVBudget(phases);

  // Add a new phase
  const handleAddPhase = () => {
    setFormError(null);

    if (!newPhaseName.trim() || !newPhaseDeltaV.trim()) {
      setFormError("Please fill in all required fields.");
      return;
    }

    const deltaV = parseFloat(newPhaseDeltaV);
    if (isNaN(deltaV) || deltaV < 0 || deltaV > 100000) {
      setFormError("Delta-V must be between 0 and 100,000 m/s.");
      return;
    }

    // Check for duplicate names (excluding current editing phase)
    const isDuplicate = phases.some(
      (phase) => phase.name.toLowerCase() === newPhaseName.trim().toLowerCase() && phase.id !== editingPhase?.id,
    );

    if (isDuplicate) {
      setFormError("A phase with this name already exists.");
      return;
    }

    const newPhase = createMissionPhase(
      newPhaseName.trim(),
      deltaV,
      newPhaseCategory,
      newPhaseDescription.trim(),
      phases,
    );
    setPhases((prev) => [...prev, newPhase]);

    // Reset form
    setNewPhaseName("");
    setNewPhaseDeltaV("");
    setNewPhaseCategory("launch");
    setNewPhaseDescription("");
    setIsAddingPhase(false);
  };

  // Add phase from common values
  const handleAddCommonPhase = (commonValue: (typeof commonValues)[0]) => {
    const newPhase = createMissionPhase(
      commonValue.name,
      commonValue.deltaV,
      commonValue.category,
      commonValue.description,
      phases,
    );
    setPhases((prev) => [...prev, newPhase]);
  };

  // Remove a phase
  const handleRemovePhase = (phaseId: string) => {
    setPhases((prev) => prev.filter((phase) => phase.id !== phaseId));
  };

  // Toggle phase enabled state
  const handleTogglePhase = (phaseId: string) => {
    setPhases((prev) =>
      prev.map((phase) => (phase.id === phaseId ? { ...phase, isEnabled: !phase.isEnabled } : phase)),
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setPhases((items) => {
      const oldIndex = items.findIndex((phase) => phase.id === active.id);
      const newIndex = items.findIndex((phase) => phase.id === over.id);

      if (oldIndex === -1 || newIndex === -1) return items;

      return arrayMove(items, oldIndex, newIndex);
    });
  };

  // Start editing a phase
  const handleStartEdit = (phase: MissionPhase) => {
    setEditingPhase(phase);
    setNewPhaseName(phase.name);
    setNewPhaseDeltaV(phase.deltaV.toString());
    setNewPhaseCategory(phase.category);
    setNewPhaseDescription(phase.description || "");
  };

  // Save edited phase
  const handleSaveEdit = () => {
    setFormError(null);

    if (!editingPhase || !newPhaseName.trim() || !newPhaseDeltaV.trim()) {
      setFormError("Please fill in all required fields.");
      return;
    }

    const deltaV = parseFloat(newPhaseDeltaV);
    if (isNaN(deltaV) || deltaV < 0 || deltaV > 100000) {
      setFormError("Delta-V must be between 0 and 100,000 m/s.");
      return;
    }

    // Check for duplicate names (excluding current editing phase)
    const isDuplicate = phases.some(
      (phase) => phase.name.toLowerCase() === newPhaseName.trim().toLowerCase() && phase.id !== editingPhase.id,
    );

    if (isDuplicate) {
      setFormError("A phase with this name already exists.");
      return;
    }

    setPhases((prev) =>
      prev.map((phase) =>
        phase.id === editingPhase.id
          ? {
              ...phase,
              name: newPhaseName.trim(),
              deltaV,
              category: newPhaseCategory,
              description: newPhaseDescription.trim(),
            }
          : phase,
      ),
    );

    // Reset editing state
    setEditingPhase(null);
    setNewPhaseName("");
    setNewPhaseDeltaV("");
    setNewPhaseCategory("launch");
    setNewPhaseDescription("");
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingPhase(null);
    setNewPhaseName("");
    setNewPhaseDeltaV("");
    setNewPhaseCategory("launch");
    setNewPhaseDescription("");
    setIsAddingPhase(false);
    setFormError(null);
  };

  // Get category color
  const getCategoryColor = (category: MissionPhase["category"]): string => {
    switch (category) {
      case "launch":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200";
      case "transfer":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200";
      case "orbital":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200";
      case "landing":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200";
      case "other":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200";
    }
  };

  return (
    <ToolPage toolKey="delta-v-budget">
      <ToolConsole className="flex min-h-[24rem] flex-col">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-foreground text-base font-semibold">Mission phases</h2>
          <Button
            type="button"
            onClick={() => setIsAddingPhase(true)}
            disabled={isAddingPhase || editingPhase !== null}
          >
            Add phase
          </Button>
        </div>

        {(isAddingPhase || editingPhase) && (
          <div className="border-border bg-muted/30 mb-6 rounded-lg border p-4">
            <h3 className="text-foreground mb-4 font-medium">{editingPhase ? "Edit phase" : "Add phase"}</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <ToolNumberField
                  id="phase-delta-v"
                  label="Delta-V"
                  unit="m/s"
                  value={newPhaseDeltaV}
                  onChange={(e) => setNewPhaseDeltaV(e.target.value)}
                  placeholder="e.g., 9400"
                  min="0"
                  max="100000"
                  step="1"
                  required
                />
                <Field>
                  <FieldLabel htmlFor="phase-category">Category</FieldLabel>
                  <Select
                    items={phaseCategoryOptions}
                    value={newPhaseCategory}
                    onValueChange={(value) => setNewPhaseCategory(value as MissionPhase["category"])}
                  >
                    <SelectTrigger id="phase-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="launch">Launch</SelectItem>
                        <SelectItem value="transfer">Transfer</SelectItem>
                        <SelectItem value="orbital">Orbital</SelectItem>
                        <SelectItem value="landing">Landing</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="phase-name">Phase name</FieldLabel>
                <Input
                  id="phase-name"
                  value={newPhaseName}
                  onChange={(e) => setNewPhaseName(e.target.value)}
                  placeholder="e.g., Launch to LEO"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="phase-description">Description (optional)</FieldLabel>
                <Input
                  id="phase-description"
                  value={newPhaseDescription}
                  onChange={(e) => setNewPhaseDescription(e.target.value)}
                  placeholder="Brief description of this phase"
                />
              </Field>

              <ToolError message={formError} className="mt-0" />

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={handleCancelEdit}>
                  Cancel
                </Button>
                <Button type="button" onClick={editingPhase ? handleSaveEdit : handleAddPhase}>
                  {editingPhase ? "Save" : "Add"}
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6">
          <div className="space-y-3">
            {phases.length === 0 ? (
              <div className="text-muted-foreground py-8 text-center">
                <FaSatellite className="mx-auto mb-4 h-16 w-16 opacity-50" />
                <p className="text-lg font-medium">No mission phases added</p>
                <p className="text-sm">Add phases to calculate your delta-v budget</p>
              </div>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={phases.map((phase) => phase.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-3">
                    {phases.map((phase) => (
                      <SortablePhaseItem
                        key={phase.id}
                        phase={phase}
                        badgeClassName={getCategoryColor(phase.category)}
                        isDisabled={isAddingPhase || editingPhase !== null}
                        onToggle={() => handleTogglePhase(phase.id)}
                        onEdit={() => handleStartEdit(phase)}
                        onRemove={() => handleRemovePhase(phase.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-foreground mb-3 text-base font-medium">Quick reference</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {commonValues.slice(0, 8).map((item) => (
              <button
                key={`${item.category}-${item.name}-${item.deltaV}`}
                type="button"
                onClick={() => handleAddCommonPhase(item)}
                className="border-border bg-muted hover:bg-accent cursor-pointer rounded-md border p-3 text-left text-sm transition-colors"
                disabled={isAddingPhase || editingPhase !== null}
              >
                <div className="font-medium">{item.name}</div>
                <div className="text-muted-foreground text-xs">{formatNumber(item.deltaV)} m/s</div>
              </button>
            ))}
          </div>
        </div>
      </ToolConsole>

      <ToolOutput aria-label="delta-v-budget result">
        {results && phases.length > 0 ? (
          <div className="grid gap-6">
            <ToolVisual
              title="Mission delta-v budget"
              label={`${formatNumber(results.enabledTotalDeltaVKm, 2)} km/s active`}
              description="Enabled mission phases build the active plan while disabled phases remain visible for comparison."
            >
              <DeltaVBudgetVisualization result={results} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={FaRocket}
                label="Active plan"
                value={`${formatNumber(results.enabledTotalDeltaV)} m/s`}
                detail={`${formatNumber(results.enabledTotalDeltaVKm, 2)} km/s from enabled phases`}
              />
              <ToolMetric
                icon={FaChartBar}
                label="All listed phases"
                value={`${formatNumber(results.totalDeltaV)} m/s`}
                detail={`${formatNumber(results.totalDeltaVKm, 2)} km/s across all phases`}
              />
            </ToolMetrics>
            <div>
              <h3 className="text-foreground mb-3 text-base font-semibold">Budget breakdown</h3>
              <div className="space-y-2">
                {Object.entries(results.budgetBreakdown).map(([category, deltaV]) => (
                  <div key={category} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block h-3 w-3 rounded-full ${
                          category === "launch"
                            ? "bg-red-500"
                            : category === "transfer"
                              ? "bg-blue-500"
                              : category === "orbital"
                                ? "bg-green-500"
                                : category === "landing"
                                  ? "bg-orange-500"
                                  : "bg-purple-500"
                        }`}
                      ></span>
                      <span className="text-foreground capitalize">{category}</span>
                    </div>
                    <span className="text-foreground font-medium">{formatNumber(deltaV)} m/s</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <ToolEmpty>Add mission phases to build and visualize the delta-v budget.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

"use client";

interface MassFractionVisualizationProps {
  initialMass: number; // In the selected unit (kg or lb)
  propellantMass: number; // In the selected unit
  structuralMass: number; // In the selected unit
  propellantMassFraction: number; // 0 to 1
  structuralMassFraction: number; // 0 to 1
  massUnit: "kg" | "lb";
}

// Helper to format numbers for display
const formatDisplayNumber = (num: number, decimals = 1) => {
  return num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const MassFractionVisualization = ({
  initialMass,
  propellantMass,
  structuralMass,
  propellantMassFraction,
  structuralMassFraction,
  massUnit,
}: MassFractionVisualizationProps) => {
  const propellantPercent = propellantMassFraction * 100;
  const structuralPercent = structuralMassFraction * 100;

  // Prevent rendering if data is invalid (e.g., initialMass is 0)
  if (initialMass <= 0 || isNaN(propellantPercent) || isNaN(structuralPercent)) {
    return (
      <div className="bg-background flex h-48 items-center justify-center rounded-md">
        <p className="text-muted-foreground">Enter valid mass values to see visualization.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {/* Stacked Bar */}
      <div className="bg-background relative h-12 w-full overflow-hidden rounded-md">
        {/* Propellant Mass Section */}
        <div
          className="bg-primary absolute top-0 left-0 flex h-full items-center justify-center transition-all duration-500 ease-out"
          style={{ width: `${propellantPercent}%` }}
        >
          {propellantPercent > 10 && <span className="text-primary-foreground text-xs font-medium">Propellant</span>}
        </div>
        {/* Structural Mass Section */}
        <div
          className="bg-secondary absolute top-0 right-0 flex h-full items-center justify-center transition-all duration-500 ease-out"
          style={{ width: `${structuralPercent}%` }}
        >
          {structuralPercent > 10 && <span className="text-secondary-foreground text-xs font-medium">Dry mass</span>}
        </div>
      </div>

      {/* Percentage Labels */}
      <div className="relative h-6 w-full">
        {/* Propellant Percentage */}
        <div
          className="text-muted-foreground absolute top-0 text-center text-sm"
          style={{
            left: `${propellantPercent / 2}%`,
            transform: "translateX(-50%)",
            width: "max-content",
          }}
        >
          {formatDisplayNumber(propellantPercent)}%
        </div>
        {/* Structural Percentage */}
        <div
          className="text-muted-foreground absolute top-0 text-center text-sm"
          style={{
            left: `${propellantPercent + structuralPercent / 2}%`,
            transform: "translateX(-50%)",
            width: "max-content",
          }}
        >
          {formatDisplayNumber(structuralPercent)}%
        </div>
      </div>

      {/* Legend and Details */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Propellant Details */}
        <div>
          <div className="text-muted-foreground text-sm">
            <span className="bg-primary mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" />
            Propellant mass
          </div>
          <div className="text-foreground mt-1 text-lg font-semibold">
            {formatDisplayNumber(propellantMass)} {massUnit}
          </div>
        </div>

        {/* Structural Details */}
        <div>
          <div className="text-muted-foreground text-sm">
            <span className="bg-secondary mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" />
            Dry mass
          </div>
          <div className="text-foreground mt-1 text-lg font-semibold">
            {formatDisplayNumber(structuralMass)} {massUnit}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MassFractionVisualization;

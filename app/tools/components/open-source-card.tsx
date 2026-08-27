import { FaGithub } from "react-icons/fa";
import { buttonVariants } from "@packages/ui/components/ui/button";

export default function OpenSourceCard() {
  return (
    <div className="border-border bg-card rounded-lg border p-6 shadow-lg">
      <div className="flex flex-col gap-4">
        <div className="space-y-2">
          <h3 className="text-foreground text-lg font-semibold">Open Source & Transparent</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            This tool is open source and its calculation logic is fully transparent. Review the implementation,
            understand how the results are produced, or contribute an improvement.
          </p>
        </div>
        <a
          href="https://github.com/AeroVia-org/tools"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm", className: "self-start" })}
        >
          <FaGithub className="h-4 w-4" />
          View source code
        </a>
      </div>
    </div>
  );
}

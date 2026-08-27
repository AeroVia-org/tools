import { LucideUserCircle } from "lucide-react";
import { Pill, PillAvatar, PillIcon } from "@packages/ui/components/user-pill";

const TOOL_AUTHORS: Record<string, { name: string; profilePictureUrl?: string }> = {
  ss7akccnt3fr227zrvk5vae5ks7kqrah: {
    name: "Eliot Gevers",
    profilePictureUrl:
      "https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvdXBsb2FkZWQvaW1nXzJ5ZTlyTXpsODRud2VnM3ladTdCUEtQRHRzRSJ9",
  },
};

export default function AuthorBadge({ authorId }: { authorId: string }) {
  const author = TOOL_AUTHORS[authorId];
  if (!author) return null;

  return (
    <div className="inline-block">
      <Pill className="border-border/50 bg-foreground/5">
        {author.profilePictureUrl ? (
          <PillAvatar
            fallback={author.name}
            src={author.profilePictureUrl}
            alt={`${author.name}'s profile picture`}
            className="h-4 w-4"
          />
        ) : (
          <PillIcon icon={LucideUserCircle} className="h-4 w-4" />
        )}
        <span className="text-muted-foreground text-sm italic">{author.name}</span>
      </Pill>
    </div>
  );
}

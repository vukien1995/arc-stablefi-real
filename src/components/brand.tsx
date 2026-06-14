import { Sparkles } from "lucide-react";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid size-9 place-items-center rounded-xl border border-emerald-300/20 bg-emerald-300/10">
        <div className="absolute inset-1 rounded-lg border border-emerald-200/10" />
        <Sparkles className="size-4 text-[var(--accent)]" />
      </div>
      {!compact && (
        <div>
          <div className="text-sm font-semibold tracking-tight">Arc StableFi</div>
          <div className="text-[10px] uppercase tracking-[0.26em] text-[var(--muted)]">
            Autonomous finance
          </div>
        </div>
      )}
    </div>
  );
}

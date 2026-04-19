type WorkspaceLoaderProps = {
  subtitle?: string;
};

export function WorkspaceLoader({
  subtitle = "Syncing your session...",
}: WorkspaceLoaderProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-6 py-12">
      <div className="flex flex-col items-center gap-6">
        <div className="relative h-24 w-24">
          <span className="absolute inset-0 rounded-[30px] border-2 border-sky-300/70 animate-[spin_2.8s_linear_infinite]" />
          <span className="absolute inset-2 rounded-[24px] border-2 border-amber-300/70 animate-[spin_2s_linear_infinite_reverse]" />
          <span className="absolute inset-4 rounded-[18px] bg-linear-to-br from-sky-100 via-white to-orange-100 shadow-inner" />
          <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-700 animate-pulse" />
        </div>

        <div className="rounded-2xl border border-white/50 bg-white/70 px-5 py-3 text-center shadow-lg backdrop-blur-sm">
          <p className="text-sm font-medium text-zinc-700">
            Preparing your calendar canvas
          </p>
          <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
        </div>
      </div>
    </main>
  );
}

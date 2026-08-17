interface SplashScreenProps {
  onEnter: () => void;
}

export function SplashScreen({ onEnter }: SplashScreenProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onEnter}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onEnter()}
      className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-background"
    >
      <img
        src="/logo.png"
        alt="Bilingual Bible Logo"
        className="mb-6 h-40 w-40 object-contain md:h-52 md:w-52"
      />
      <h1 className="mb-2 text-center text-3xl font-bold tracking-wide text-[hsl(var(--foreground))] md:text-4xl">
        BILINGUAL BIBLE
      </h1>
      <p className="text-center text-sm font-bold tracking-wider text-[hsl(var(--muted-foreground))] md:text-base">
        MADE BY AMAN KOSHY
      </p>
      <p className="mt-10 animate-pulse text-center text-sm font-semibold uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
        Tap to enter bible
      </p>
    </div>
  );
}

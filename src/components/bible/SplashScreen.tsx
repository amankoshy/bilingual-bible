import { useState } from "react";

interface SplashScreenProps {
  ready: boolean;
  onEnter: () => void;
}

export function SplashScreen({ ready, onEnter }: SplashScreenProps) {
  const [tapped, setTapped] = useState(false);

  const handleEnter = () => {
    setTapped(true);
    if (ready) onEnter();
  };

  // If the user tapped before data finished loading, enter as soon as it's ready
  if (tapped && ready) {
    onEnter();
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleEnter}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleEnter()}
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
        {tapped && !ready
          ? "Preparing verses…"
          : ready
            ? "Tap to enter bible"
            : "Loading…"}
      </p>
    </div>
  );
}

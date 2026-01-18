import { useRef, useEffect, useCallback } from "react";
import { Verse } from "@/types/bible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface VerseDisplayProps {
  verses: Verse[];
  fontSize: number;
  isLoading: boolean;
}

export function VerseDisplay({ verses, fontSize, isLoading }: VerseDisplayProps) {
  const englishRef = useRef<HTMLDivElement>(null);
  const malayalamRef = useRef<HTMLDivElement>(null);
  const isSyncing = useRef(false);

  const syncScroll = useCallback((source: "english" | "malayalam") => {
    if (isSyncing.current) return;
    
    const sourceEl = source === "english" ? englishRef.current : malayalamRef.current;
    const targetEl = source === "english" ? malayalamRef.current : englishRef.current;
    
    if (!sourceEl || !targetEl) return;
    
    isSyncing.current = true;
    
    const scrollPercentage = sourceEl.scrollTop / (sourceEl.scrollHeight - sourceEl.clientHeight);
    targetEl.scrollTop = scrollPercentage * (targetEl.scrollHeight - targetEl.clientHeight);
    
    requestAnimationFrame(() => {
      isSyncing.current = false;
    });
  }, []);

  useEffect(() => {
    const englishEl = englishRef.current;
    const malayalamEl = malayalamRef.current;

    if (!englishEl || !malayalamEl) return;

    const handleEnglishScroll = () => syncScroll("english");
    const handleMalayalamScroll = () => syncScroll("malayalam");

    englishEl.addEventListener("scroll", handleEnglishScroll, { passive: true });
    malayalamEl.addEventListener("scroll", handleMalayalamScroll, { passive: true });

    return () => {
      englishEl.removeEventListener("scroll", handleEnglishScroll);
      malayalamEl.removeEventListener("scroll", handleMalayalamScroll);
    };
  }, [syncScroll]);

  // Reset scroll position when verses change
  useEffect(() => {
    if (englishRef.current) englishRef.current.scrollTop = 0;
    if (malayalamRef.current) malayalamRef.current.scrollTop = 0;
  }, [verses]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading verses...</div>
      </div>
    );
  }

  if (verses.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p className="text-lg">No verses found</p>
          <p className="text-sm">Select a book and chapter from the menu</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* English Panel */}
      <div
        ref={englishRef}
        className="flex-1 overflow-y-auto bg-[hsl(var(--english-bg))] p-4 scrollbar-thin"
        style={{ fontSize: `${fontSize}px` }}
      >
        <h2 className="mb-4 text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Amplified Bible
        </h2>
        <div className="mx-auto max-w-xl space-y-4">
          {verses.map((verse) => (
            <p key={verse.id} className="leading-relaxed">
              <sup className="mr-1 font-semibold text-[hsl(var(--verse-number))]">
                {verse.verse_number}
              </sup>
              {verse.text_english}
            </p>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="w-px bg-[hsl(var(--divider))]" />

      {/* Malayalam Panel */}
      <div
        ref={malayalamRef}
        className="flex-1 overflow-y-auto bg-[hsl(var(--malayalam-bg))] p-4 scrollbar-thin"
        style={{ fontSize: `${fontSize}px` }}
      >
        <h2 className="mb-4 text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          MALOMB Bible
        </h2>
        <div className="mx-auto max-w-xl space-y-4">
          {verses.map((verse) => (
            <p key={verse.id} className="leading-relaxed" lang="ml">
              <sup className="mr-1 font-semibold text-[hsl(var(--verse-number))]">
                {verse.verse_number}
              </sup>
              {verse.text_malayalam}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

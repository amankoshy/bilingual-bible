import { useRef, useEffect, useCallback } from "react";
import { Verse, Book } from "@/types/bible";
import { BibleNavigation } from "@/types/bible";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerseDisplayProps {
  verses: Verse[];
  fontSize: number;
  isLoading: boolean;
  navigation: BibleNavigation;
  books: Book[];
  onNavigate: (nav: BibleNavigation) => void;
}

export function VerseDisplay({ verses, fontSize, isLoading, navigation, books, onNavigate }: VerseDisplayProps) {
  const englishRef = useRef<HTMLDivElement>(null);
  const malayalamRef = useRef<HTMLDivElement>(null);
  const isSyncing = useRef(false);

  const currentBook = books.find((b) => b.name === navigation.book);
  const currentBookIndex = books.findIndex((b) => b.name === navigation.book);

  const hasPrev = navigation.chapter > 1 || currentBookIndex > 0;
  const hasNext = (currentBook && navigation.chapter < currentBook.chapters) || currentBookIndex < books.length - 1;

  const goToPrev = () => {
    if (navigation.chapter > 1) {
      onNavigate({ book: navigation.book, chapter: navigation.chapter - 1 });
    } else if (currentBookIndex > 0) {
      const prevBook = books[currentBookIndex - 1];
      onNavigate({ book: prevBook.name, chapter: prevBook.chapters });
    }
  };

  const goToNext = () => {
    if (currentBook && navigation.chapter < currentBook.chapters) {
      onNavigate({ book: navigation.book, chapter: navigation.chapter + 1 });
    } else if (currentBookIndex < books.length - 1) {
      const nextBook = books[currentBookIndex + 1];
      onNavigate({ book: nextBook.name, chapter: 1 });
    }
  };

  const syncScroll = useCallback((source: "english" | "malayalam") => {
    if (isSyncing.current) return;

    const sourceEl = source === "english" ? englishRef.current : malayalamRef.current;
    const targetEl = source === "english" ? malayalamRef.current : englishRef.current;

    if (!sourceEl || !targetEl) return;

    isSyncing.current = true;

    const maxScroll = sourceEl.scrollHeight - sourceEl.clientHeight;
    if (maxScroll > 0) {
      const ratio = sourceEl.scrollTop / maxScroll;
      const targetMax = targetEl.scrollHeight - targetEl.clientHeight;
      targetEl.scrollTop = ratio * targetMax;
    }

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

  // Reset scroll on chapter change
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

  const ChapterNav = () => (
    <div className="flex items-center justify-between gap-4 py-6">
      <Button
        variant="outline"
        size="sm"
        onClick={goToPrev}
        disabled={!hasPrev}
        className="gap-1"
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </Button>
      <span className="text-sm font-medium text-muted-foreground">
        {navigation.book} {navigation.chapter}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={goToNext}
        disabled={!hasNext}
        className="gap-1"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );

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
          <ChapterNav />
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
          <ChapterNav />
        </div>
      </div>
    </div>
  );
}

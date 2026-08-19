import { useRef, useEffect } from "react";
import { Verse, Book } from "@/types/bible";
import { BibleNavigation } from "@/types/bible";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface VerseDisplayProps {
  verses: Verse[];
  fontSize: number;
  isLoading: boolean;
  navigation: BibleNavigation;
  books: Book[];
  onNavigate: (nav: BibleNavigation) => void;
}

export function VerseDisplay({ verses, fontSize, isLoading, navigation, books, onNavigate }: VerseDisplayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);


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

  // Scroll to target verse or reset to top on chapter change
  useEffect(() => {
    if (!scrollRef.current) return;
    if (navigation.verse) {
      setTimeout(() => {
        const el = document.getElementById(`verse-${navigation.verse}`);
        if (el && scrollRef.current) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Apply highlight instantly (no transition)
          el.style.transition = 'none';
          el.style.backgroundColor = 'hsl(var(--primary) / 0.25)';
          // After 2s, fade it out
          setTimeout(() => {
            el.style.transition = 'background-color 1s ease-out';
            el.style.backgroundColor = '';
          }, 2000);
        }
      }, 100);
    } else {
      scrollRef.current.scrollTop = 0;
    }
  }, [verses, navigation.verse]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="animate-pulse text-muted-foreground" />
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
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto scrollbar-thin"
      style={{ fontSize: `${fontSize}px` }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        if (!start) return;
        touchStart.current = null;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        if (dx < 0 && hasNext) goToNext();
        if (dx > 0 && hasPrev) goToPrev();
      }}
    >

      {/* Column Headers */}
      <div className="sticky top-0 z-10 flex border-b border-[hsl(var(--divider))]">
        <div className="flex-1 bg-[hsl(var(--english-bg))] py-3 text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Amplified Bible
        </div>
        <div className="w-px bg-[hsl(var(--divider))]" />
        <div className="flex-1 bg-[hsl(var(--malayalam-bg))] py-3 text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Malayalam Bible
        </div>
      </div>

      {/* Verse Rows */}
      <div>
        {verses.map((verse) => (
          <div key={verse.id} id={`verse-${verse.verse_number}`} className="flex border-b border-border/30 transition-colors duration-500">
            <div className="flex-1 min-w-0 bg-[hsl(var(--english-bg))] px-2 sm:px-4 py-3">
              <p className="leading-relaxed break-words">
                <sup className="mr-1 font-semibold text-[hsl(var(--verse-number))]">
                  {verse.verse_number}
                </sup>
                {verse.text_english}
              </p>
            </div>
            <div className="w-px shrink-0 bg-[hsl(var(--divider))]" />
            <div className="flex-1 min-w-0 bg-[hsl(var(--malayalam-bg))] px-2 sm:px-4 py-3">
              <p className="leading-relaxed break-words" lang="ml">
                <sup className="mr-1 font-semibold text-[hsl(var(--verse-number))]">
                  {verse.verse_number}
                </sup>
                {verse.text_malayalam}
              </p>
            </div>
          </div>
        ))}
      </div>

      <ChapterNav />
    </div>
  );
}

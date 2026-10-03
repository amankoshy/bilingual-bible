import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVerses } from "@/hooks/useBibleData";
import { RefTarget } from "@/lib/commentary-format";

interface Props {
  target: RefTarget;
  fontSize: number;
  onClose: () => void;
}

export function ReferenceViewer({ target, fontSize, onClose }: Props) {
  const { data: verses = [], isLoading } = useVerses(target.book, target.chapter);

  useEffect(() => {
    if (!verses.length) return;
    const t = setTimeout(() => {
      const el = document.getElementById(`ref-verse-${target.verse}`);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.style.backgroundColor = "hsl(var(--primary) / 0.25)";
      setTimeout(() => {
        el.style.transition = "background-color 1s ease-out";
        el.style.backgroundColor = "";
      }, 2000);
    }, 100);
    return () => clearTimeout(t);
  }, [verses, target.verse]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex items-center justify-between border-b bg-card px-3 py-3 shadow-sm">
        <h2 className="truncate text-lg font-semibold">
          {target.book} {target.chapter}:{target.verse}
        </h2>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
          <X className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin" style={{ fontSize: `${fontSize}px` }}>
        {isLoading ? (
          <div className="p-6 text-center text-muted-foreground">…</div>
        ) : (
          verses.map((v) => (
            <div key={v.id} id={`ref-verse-${v.verse_number}`} className="flex border-b border-border/30">
              <div className="min-w-0 flex-1 bg-[hsl(var(--english-bg))] px-2 py-3 sm:px-4">
                <p className="break-words leading-relaxed">
                  <sup className="mr-1 font-semibold text-[hsl(var(--verse-number))]">{v.verse_number}</sup>
                  {v.text_english}
                </p>
              </div>
              <div className="w-px shrink-0 bg-[hsl(var(--divider))]" />
              <div className="min-w-0 flex-1 bg-[hsl(var(--malayalam-bg))] px-2 py-3 sm:px-4">
                <p className="break-words leading-relaxed" lang="ml">
                  <sup className="mr-1 font-semibold text-[hsl(var(--verse-number))]">{v.verse_number}</sup>
                  {v.text_malayalam}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

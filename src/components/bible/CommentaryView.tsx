import { useMemo } from "react";
import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BibleNavigation } from "@/types/bible";
import { formatCommentary, paragraphize } from "@/lib/commentary-format";

interface CommentaryViewProps {
  navigation: BibleNavigation;
  fontSize: number;
  isLoading: boolean;
  chapterText: string;
  introText: string;
  onBack: () => void;
}

export function CommentaryView({
  navigation,
  fontSize,
  isLoading,
  chapterText,
  introText,
  onBack,
}: CommentaryViewProps) {
  const body = chapterText || introText;
  const usingIntro = !chapterText && !!introText;
  const blocks = useMemo(() => formatCommentary(body), [body]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="mx-auto max-w-3xl px-4 py-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={onBack} className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Bible
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            {navigation.book} {navigation.chapter}
          </span>
        </div>

        <div className="mb-6 rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-primary">
            {usingIntro ? (
              <BookOpen className="h-5 w-5" />
            ) : (
              <Sparkles className="h-5 w-5" />
            )}
            <span className="text-xs font-semibold uppercase tracking-widest">
              {usingIntro ? "Book overview" : "Chapter commentary"}
            </span>
          </div>
          <h2 className="text-2xl font-bold leading-tight">
            {navigation.book} {navigation.chapter}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {blocks.length > 0
              ? `${blocks.length} note${blocks.length === 1 ? "" : "s"} for this ${usingIntro ? "book" : "chapter"}`
              : "Study notes"}
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : blocks.length ? (
          <div className="space-y-4 pb-4">
            {blocks.map((block, i) => (
              <article
                key={i}
                className="rounded-xl border border-border/70 bg-card/60 p-4 transition-colors hover:border-primary/40"
              >
                {block.reference && (
                  <span className="mb-2 inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold tracking-wide text-primary">
                    {navigation.book} {block.reference}
                  </span>
                )}
                <div style={{ fontSize: `${fontSize}px` }} className="space-y-3">
                  {block.keyword && (
                    <p className="font-semibold text-foreground">
                      {block.keyword}
                    </p>
                  )}
                  {paragraphize(block.body).map((p, j) => (
                    <p key={j} className="leading-relaxed text-foreground/90">
                      {p}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">
            No commentary available for this chapter.
          </p>
        )}

        <div className="py-8">
          <Button variant="outline" size="sm" onClick={onBack} className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Bible
          </Button>
        </div>
      </div>
    </div>
  );
}

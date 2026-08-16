import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BibleNavigation } from "@/types/bible";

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

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="mx-auto max-w-3xl px-4 py-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={onBack} className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Bible
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            {navigation.book} {navigation.chapter}
          </span>
        </div>

        <h2 className="mb-1 text-xl font-semibold">
          Meaning of {navigation.book} {navigation.chapter}
        </h2>
        <p className="mb-5 text-xs uppercase tracking-wide text-muted-foreground">
          {usingIntro ? "Book overview" : "Chapter commentary"}
        </p>

        {isLoading ? (
          <div className="animate-pulse text-muted-foreground">Loading…</div>
        ) : body ? (
          <div style={{ fontSize: `${fontSize}px` }} className="space-y-4">
            {body.split("\n\n").map((p, i) => (
              <p key={i} className="leading-relaxed">
                {p}
              </p>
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

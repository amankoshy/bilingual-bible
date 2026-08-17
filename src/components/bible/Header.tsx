import { Menu, Minus, Plus, BookOpen, ArrowLeft, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BibleNavigation } from "@/types/bible";
import { useTheme } from "@/hooks/useTheme";

interface HeaderProps {
  navigation: BibleNavigation;
  bookMalayalam: string;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  onMenuClick: () => void;
  showMeaning: boolean;
  onToggleMeaning: () => void;
}

export function Header({
  navigation,
  bookMalayalam,
  fontSize,
  onFontSizeChange,
  onMenuClick,
  showMeaning,
  onToggleMeaning,
}: HeaderProps) {
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-card px-2 py-3 shadow-sm sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="shrink-0"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex min-w-0 flex-col">
          <h1 className="truncate text-lg font-semibold leading-tight">
            {navigation.book} {navigation.chapter}
          </h1>
          <span className="truncate text-sm text-muted-foreground">
            {bookMalayalam} {navigation.chapter}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <div className="mr-1 flex items-center rounded-full border p-0.5">
          <Button
            variant={theme === "light" ? "secondary" : "ghost"}
            size="icon"
            aria-label="Light mode"
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
            className="h-7 w-7 rounded-full"
          >
            <Sun className="h-4 w-4" />
          </Button>
          <Button
            variant={theme === "dark" ? "secondary" : "ghost"}
            size="icon"
            aria-label="Dark mode"
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
            className="h-7 w-7 rounded-full"
          >
            <Moon className="h-4 w-4" />
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleMeaning}
          className="h-8 gap-1 px-2 text-xs"
        >
          {showMeaning ? (
            <>
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Bible</span>
            </>
          ) : (
            <>
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Meaning of the chapter</span>
              <span className="sm:hidden">Meaning</span>
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onFontSizeChange(Math.max(12, fontSize - 2))}
          disabled={fontSize <= 12}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-6 text-center text-sm text-muted-foreground">
          {fontSize}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onFontSizeChange(Math.min(32, fontSize + 2))}
          disabled={fontSize >= 32}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}

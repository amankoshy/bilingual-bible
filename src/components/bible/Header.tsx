import { Menu, Minus, Plus, BookOpen, ArrowLeft, Sun, Moon, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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

  const meaningButton = (
    <Button
      variant="outline"
      size="sm"
      onClick={onToggleMeaning}
      className="h-8 gap-1 px-2 text-xs"
    >
      {showMeaning ? (
        <>
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Bible
        </>
      ) : (
        <>
          <BookOpen className="h-3.5 w-3.5" />
          Meaning of the chapter
        </>
      )}
    </Button>
  );

  const themeToggle = (
    <div className="mr-1 inline-flex items-center rounded-full border p-0.5">
      <Button variant={theme === "light" ? "secondary" : "ghost"} size="icon" aria-label="Light mode" aria-pressed={theme === "light"} onClick={() => setTheme("light")} className="h-7 w-7 rounded-full">
        <Sun className="h-4 w-4" />
      </Button>
      <Button variant={theme === "dark" ? "secondary" : "ghost"} size="icon" aria-label="Dark mode" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")} className="h-7 w-7 rounded-full">
        <Moon className="h-4 w-4" />
      </Button>
    </div>
  );

  const fontControls = (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" aria-label="Smaller text" onClick={() => onFontSizeChange(Math.max(12, fontSize - 2))} disabled={fontSize <= 12}>
        <Minus className="h-4 w-4" />
      </Button>
      <span className="w-6 text-center text-sm text-muted-foreground">{fontSize}</span>
      <Button variant="ghost" size="icon" aria-label="Larger text" onClick={() => onFontSizeChange(Math.min(32, fontSize + 2))} disabled={fontSize >= 32}>
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <header className="sticky top-0 z-10 border-b bg-card shadow-sm">
      <div className="flex items-center justify-between gap-2 px-2 py-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="shrink-0"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Choose book, chapter or verse"
          className="flex min-w-0 flex-col rounded-md px-1 py-0.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <h1 className="truncate text-lg font-semibold leading-tight">
            {navigation.book} {navigation.chapter}
          </h1>
          <span className="truncate text-sm text-muted-foreground">
            {bookMalayalam} {navigation.chapter}
          </span>
        </button>
      </div>

      <div className="hidden shrink-0 items-center gap-1 sm:flex">
        {themeToggle}
        {meaningButton}
        {fontControls}
      </div>

      <div className="sm:hidden">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Settings">
              <Settings className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Screen mode</p>
              {themeToggle}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Text size</p>
              {fontControls}
            </div>
          </PopoverContent>
        </Popover>
      </div>
      </div>

      <div className="flex justify-center border-t px-2 py-2 sm:hidden">
        {meaningButton}
      </div>
    </header>
  );
}

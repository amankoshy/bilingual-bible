import { Menu, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BibleNavigation } from "@/types/bible";

interface HeaderProps {
  navigation: BibleNavigation;
  bookMalayalam: string;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  onMenuClick: () => void;
}

export function Header({
  navigation,
  bookMalayalam,
  fontSize,
  onFontSizeChange,
  onMenuClick,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-card px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="shrink-0"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold leading-tight">
            {navigation.book} {navigation.chapter}
          </h1>
          <span className="text-sm text-muted-foreground">
            {bookMalayalam} {navigation.chapter}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onFontSizeChange(Math.max(12, fontSize - 2))}
          disabled={fontSize <= 12}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-8 text-center text-sm text-muted-foreground">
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

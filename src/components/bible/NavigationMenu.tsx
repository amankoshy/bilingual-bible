import { useState } from "react";
import { ChevronLeft, BookOpen } from "lucide-react";
import { Book, BibleNavigation } from "@/types/bible";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface NavigationMenuProps {
  books: Book[];
  currentNavigation: BibleNavigation;
  onNavigate: (nav: BibleNavigation) => void;
  onClose: () => void;
}

export function NavigationMenu({
  books,
  currentNavigation,
  onNavigate,
  onClose,
}: NavigationMenuProps) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const handleBookClick = (book: Book) => {
    setSelectedBook(book);
  };

  const handleChapterClick = (chapter: number) => {
    if (selectedBook) {
      onNavigate({ book: selectedBook.name, chapter });
      setSelectedBook(null);
      onClose();
    }
  };

  const handleBack = () => {
    setSelectedBook(null);
  };

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex items-center gap-2 border-b border-sidebar-border p-4">
        {selectedBook ? (
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
        ) : (
          <BookOpen className="h-5 w-5 text-sidebar-primary" />
        )}
        <h2 className="text-lg font-semibold text-sidebar-foreground">
          {selectedBook ? (
            <span className="flex flex-col">
              <span>{selectedBook.name}</span>
              <span className="text-sm font-normal text-sidebar-foreground/70">
                {selectedBook.name_malayalam}
              </span>
            </span>
          ) : (
            "Select Book"
          )}
        </h2>
      </div>

      <ScrollArea className="flex-1">
        {selectedBook ? (
          <div className="grid grid-cols-5 gap-2 p-4">
            {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map(
              (chapter) => (
                <Button
                  key={chapter}
                  variant={
                    currentNavigation.book === selectedBook.name &&
                    currentNavigation.chapter === chapter
                      ? "default"
                      : "outline"
                  }
                  className={cn(
                    "h-10 w-full",
                    currentNavigation.book === selectedBook.name &&
                      currentNavigation.chapter === chapter &&
                      "bg-primary text-primary-foreground"
                  )}
                  onClick={() => handleChapterClick(chapter)}
                >
                  {chapter}
                </Button>
              )
            )}
          </div>
        ) : (
          <div className="flex flex-col">
            {books.map((book) => (
              <button
                key={book.name}
                className={cn(
                  "flex flex-col items-start px-4 py-3 text-left transition-colors hover:bg-sidebar-accent",
                  currentNavigation.book === book.name &&
                    "bg-sidebar-accent border-l-4 border-sidebar-primary"
                )}
                onClick={() => handleBookClick(book)}
              >
                <span className="font-medium text-sidebar-foreground">
                  {book.name}
                </span>
                <span className="text-sm text-sidebar-foreground/70">
                  {book.name_malayalam}
                </span>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

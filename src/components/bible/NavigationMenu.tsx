import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, BookOpen } from "lucide-react";
import { Book, BibleNavigation } from "@/types/bible";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface NavigationMenuProps {
  books: Book[];
  currentNavigation: BibleNavigation;
  onNavigate: (nav: BibleNavigation) => void;
  onClose: () => void;
}

const OT_BOOKS = [
  "Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth",
  "1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra",
  "Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes","Song of Solomon",
  "Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos",
  "Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi"
];

export function NavigationMenu({
  books,
  currentNavigation,
  onNavigate,
  onClose,
}: NavigationMenuProps) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [testament, setTestament] = useState<"old" | "new">("old");

  const filteredBooks = books.filter((b) =>
    testament === "old" ? OT_BOOKS.includes(b.name) : !OT_BOOKS.includes(b.name)
  );

  const handleBookClick = (book: Book) => {
    setSelectedBook(book);
    setSelectedChapter(null);
  };

  const handleChapterClick = (chapter: number) => {
    if (selectedBook) {
      setSelectedChapter(chapter);
    }
  };

  const handleVerseClick = (verse: number) => {
    if (selectedBook && selectedChapter) {
      onNavigate({ book: selectedBook.name, chapter: selectedChapter, verse });
      setSelectedBook(null);
      setSelectedChapter(null);
      onClose();
    }
  };

  const handleGoToChapter = () => {
    if (selectedBook && selectedChapter) {
      onNavigate({ book: selectedBook.name, chapter: selectedChapter });
      setSelectedBook(null);
      setSelectedChapter(null);
      onClose();
    }
  };

  const handleBack = () => {
    if (selectedChapter) {
      setSelectedChapter(null);
    } else {
      setSelectedBook(null);
    }
  };

  const [verseCount, setVerseCount] = useState(0);

  useEffect(() => {
    if (selectedBook && selectedChapter) {
      supabase
        .from("verses")
        .select("verse_number")
        .eq("book", selectedBook.name)
        .eq("chapter", selectedChapter)
        .order("verse_number", { ascending: false })
        .limit(1)
        .then(({ data }) => {
          setVerseCount(data?.[0]?.verse_number || 0);
        });
    }
  }, [selectedBook, selectedChapter]);

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex items-center gap-2 border-b border-sidebar-border p-4">
        {(selectedBook) ? (
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
        ) : (
          <BookOpen className="h-5 w-5 text-sidebar-primary" />
        )}
        <h2 className="text-lg font-semibold text-sidebar-foreground">
          {selectedChapter && selectedBook ? (
            <span className="flex flex-col">
              <span>{selectedBook.name} {selectedChapter}</span>
              <span className="text-sm font-normal text-sidebar-foreground/70">
                Select a verse or go to chapter
              </span>
            </span>
          ) : selectedBook ? (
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
        {selectedChapter && selectedBook ? (
          <div className="p-4">
            <Button
              variant="default"
              className="mb-4 w-full"
              onClick={handleGoToChapter}
            >
              Go to {selectedBook.name} {selectedChapter}
            </Button>
            <p className="mb-2 text-sm text-sidebar-foreground/70">Or pick a verse:</p>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: verseCount }, (_, i) => i + 1)
                .map((verse) => (
                  <Button
                    key={verse}
                    variant="outline"
                    className="h-10 w-full"
                    onClick={() => handleVerseClick(verse)}
                  >
                    {verse}
                  </Button>
                ))}
            </div>
          </div>
        ) : selectedBook ? (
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
            <div className="p-3 border-b border-sidebar-border">
              <Tabs value={testament} onValueChange={(v) => setTestament(v as "old" | "new")}>
                <TabsList className="w-full">
                  <TabsTrigger value="old" className="flex-1">Old Testament</TabsTrigger>
                  <TabsTrigger value="new" className="flex-1">New Testament</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            {filteredBooks.map((book) => (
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

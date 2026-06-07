import { useState } from "react";
import { useBooks, useVerses } from "@/hooks/useBibleData";
import { BibleNavigation } from "@/types/bible";
import { Header } from "./Header";
import { NavigationMenu } from "./NavigationMenu";
import { VerseDisplay } from "./VerseDisplay";
import { SplashScreen } from "./SplashScreen";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export function BibleReader() {
  const [navigation, setNavigation] = useState<BibleNavigation>({
    book: "Genesis",
    chapter: 1,
  });
  const [fontSize, setFontSize] = useState(18);
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: books = [], isLoading: booksLoading } = useBooks();
  const { data: verses = [], isLoading: versesLoading } = useVerses(
    navigation.book,
    navigation.chapter
  );

  const currentBook = books.find((b) => b.name === navigation.book);
  const bookMalayalam = currentBook?.name_malayalam || "";

  const handleNavigate = (nav: BibleNavigation) => {
    setNavigation(nav);
  };

  return (
    <>
      <SplashScreen ready={!booksLoading && !versesLoading} />
      <div className="flex h-screen flex-col">
      <Header
        navigation={navigation}
        bookMalayalam={bookMalayalam}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        onMenuClick={() => setMenuOpen(true)}
      />

      <VerseDisplay
        verses={verses}
        fontSize={fontSize}
        isLoading={versesLoading || booksLoading}
        navigation={navigation}
        books={books}
        onNavigate={handleNavigate}
      />

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <NavigationMenu
            books={books}
            currentNavigation={navigation}
            onNavigate={handleNavigate}
            onClose={() => setMenuOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
    </>
  );
}

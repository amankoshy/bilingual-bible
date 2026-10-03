import { useState } from "react";
import { useBooks, useVerses } from "@/hooks/useBibleData";
import { useCommentary } from "@/hooks/useCommentary";
import { BibleNavigation } from "@/types/bible";
import { Header } from "./Header";
import { NavigationMenu } from "./NavigationMenu";
import { VerseDisplay } from "./VerseDisplay";
import { CommentaryView } from "./CommentaryView";
import { SplashScreen } from "./SplashScreen";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export function BibleReader() {
  const [navigation, setNavigation] = useState<BibleNavigation>({
    book: "Genesis",
    chapter: 1,
  });
  const [fontSize, setFontSize] = useState(18);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showMeaning, setShowMeaning] = useState(false);

  const { data: books = [], isLoading: booksLoading } = useBooks();
  const { data: verses = [], isLoading: versesLoading } = useVerses(
    navigation.book,
    navigation.chapter
  );
  const {
    data: commentary,
    isLoading: commentaryLoading,
    error: commentaryError,
  } = useCommentary(navigation.book, navigation.chapter, showMeaning);

  const currentBook = books.find((b) => b.name === navigation.book);
  const bookMalayalam = currentBook?.name_malayalam || "";

  const handleNavigate = (nav: BibleNavigation) => {
    setNavigation(nav);
    setShowMeaning(false);
  };

  return (
    <>
      {showSplash && <SplashScreen
          ready={!booksLoading && !versesLoading}
          onEnter={() => setShowSplash(false)}
        />}
      <div className="flex h-screen flex-col">
        <Header
          navigation={navigation}
          bookMalayalam={bookMalayalam}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
          onMenuClick={() => setMenuOpen(true)}
          showMeaning={showMeaning}
          onToggleMeaning={() => setShowMeaning((v) => !v)}
        />

        {showMeaning ? (
          <CommentaryView
            navigation={navigation}
            fontSize={fontSize}
            isLoading={commentaryLoading}
            text={commentary?.text || ""}
            isIntro={!!commentary?.isIntro}
            error={commentaryError ? (commentaryError as Error).message : undefined}
            onBack={() => setShowMeaning(false)}
          />
        ) : (
          <VerseDisplay
            verses={verses}
            fontSize={fontSize}
            isLoading={versesLoading || booksLoading}
            navigation={navigation}
            books={books}
            onNavigate={handleNavigate}
          />
        )}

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

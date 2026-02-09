import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, Trash2, Database, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import initSqlJs, { Database as SqlJsDatabase } from "sql.js";

// Book order mapping
const BOOK_ORDER: Record<string, { order: number; malayalam: string }> = {
  "Genesis": { order: 1, malayalam: "ഉൽപത്തി" },
  "Exodus": { order: 2, malayalam: "പുറപ്പാട്" },
  "Leviticus": { order: 3, malayalam: "ലേവ്യപുസ്തകം" },
  "Numbers": { order: 4, malayalam: "സംഖ്യാപുസ്തകം" },
  "Deuteronomy": { order: 5, malayalam: "ആവർത്തനം" },
  "Joshua": { order: 6, malayalam: "യോശുവ" },
  "Judges": { order: 7, malayalam: "ന്യായാധിപന്മാർ" },
  "Ruth": { order: 8, malayalam: "രൂത്ത്" },
  "1 Samuel": { order: 9, malayalam: "1 ശമൂവേൽ" },
  "2 Samuel": { order: 10, malayalam: "2 ശമൂവേൽ" },
  "1 Kings": { order: 11, malayalam: "1 രാജാക്കന്മാർ" },
  "2 Kings": { order: 12, malayalam: "2 രാജാക്കന്മാർ" },
  "1 Chronicles": { order: 13, malayalam: "1 ദിനവൃത്താന്തം" },
  "2 Chronicles": { order: 14, malayalam: "2 ദിനവൃത്താന്തം" },
  "Ezra": { order: 15, malayalam: "എസ്രാ" },
  "Nehemiah": { order: 16, malayalam: "നെഹെമ്യാവ്" },
  "Esther": { order: 17, malayalam: "എസ്ഥേർ" },
  "Job": { order: 18, malayalam: "ഇയ്യോബ്" },
  "Psalms": { order: 19, malayalam: "സങ്കീർത്തനങ്ങൾ" },
  "Proverbs": { order: 20, malayalam: "സദൃശവാക്യങ്ങൾ" },
  "Ecclesiastes": { order: 21, malayalam: "സഭാപ്രസംഗി" },
  "Song of Solomon": { order: 22, malayalam: "ഉത്തമഗീതം" },
  "Isaiah": { order: 23, malayalam: "യെശയ്യാവ്" },
  "Jeremiah": { order: 24, malayalam: "യിരെമ്യാവ്" },
  "Lamentations": { order: 25, malayalam: "വിലാപങ്ങൾ" },
  "Ezekiel": { order: 26, malayalam: "യെഹെസ്കേൽ" },
  "Daniel": { order: 27, malayalam: "ദാനിയേൽ" },
  "Hosea": { order: 28, malayalam: "ഹോശേയ" },
  "Joel": { order: 29, malayalam: "യോവേൽ" },
  "Amos": { order: 30, malayalam: "ആമോസ്" },
  "Obadiah": { order: 31, malayalam: "ഓബദ്യാവ്" },
  "Jonah": { order: 32, malayalam: "യോനാ" },
  "Micah": { order: 33, malayalam: "മീഖാ" },
  "Nahum": { order: 34, malayalam: "നഹൂം" },
  "Habakkuk": { order: 35, malayalam: "ഹബക്കൂക്ക്" },
  "Zephaniah": { order: 36, malayalam: "സെഫന്യാവ്" },
  "Haggai": { order: 37, malayalam: "ഹഗ്ഗായി" },
  "Zechariah": { order: 38, malayalam: "സഖറിയാ" },
  "Malachi": { order: 39, malayalam: "മലാഖി" },
  "Matthew": { order: 40, malayalam: "മത്തായി" },
  "Mark": { order: 41, malayalam: "മർക്കോസ്" },
  "Luke": { order: 42, malayalam: "ലൂക്കോസ്" },
  "John": { order: 43, malayalam: "യോഹന്നാൻ" },
  "Acts": { order: 44, malayalam: "അപ്പൊസ്തലന്മാരുടെ പ്രവൃത്തികൾ" },
  "Romans": { order: 45, malayalam: "റോമർ" },
  "1 Corinthians": { order: 46, malayalam: "1 കൊരിന്ത്യർ" },
  "2 Corinthians": { order: 47, malayalam: "2 കൊരിന്ത്യർ" },
  "Galatians": { order: 48, malayalam: "ഗലാത്യർ" },
  "Ephesians": { order: 49, malayalam: "എഫെസ്യർ" },
  "Philippians": { order: 50, malayalam: "ഫിലിപ്പിയർ" },
  "Colossians": { order: 51, malayalam: "കൊലോസ്സ്യർ" },
  "1 Thessalonians": { order: 52, malayalam: "1 തെസ്സലോനിക്യർ" },
  "2 Thessalonians": { order: 53, malayalam: "2 തെസ്സലോനിക്യർ" },
  "1 Timothy": { order: 54, malayalam: "1 തിമോത്തി" },
  "2 Timothy": { order: 55, malayalam: "2 തിമോത്തി" },
  "Titus": { order: 56, malayalam: "തീത്തോസ്" },
  "Philemon": { order: 57, malayalam: "ഫിലേമോൻ" },
  "Hebrews": { order: 58, malayalam: "എബ്രായർ" },
  "James": { order: 59, malayalam: "യാക്കോബ്" },
  "1 Peter": { order: 60, malayalam: "1 പത്രോസ്" },
  "2 Peter": { order: 61, malayalam: "2 പത്രോസ്" },
  "1 John": { order: 62, malayalam: "1 യോഹന്നാൻ" },
  "2 John": { order: 63, malayalam: "2 യോഹന്നാൻ" },
  "3 John": { order: 64, malayalam: "3 യോഹന്നാൻ" },
  "Jude": { order: 65, malayalam: "യൂദാ" },
  "Revelation": { order: 66, malayalam: "വെളിപാട്" },
};

const ENGLISH_BOOKS = Object.keys(BOOK_ORDER);

// Aliases for numbered books as they appear in the text file
const BOOK_ALIASES: Record<string, string> = {
  "1st Samuel": "1 Samuel",
  "2nd Samuel": "2 Samuel",
  "1st Kings": "1 Kings",
  "2nd Kings": "2 Kings",
  "1st Chronicles": "1 Chronicles",
  "2nd Chronicles": "2 Chronicles",
  "1st Corinthians": "1 Corinthians",
  "2nd Corinthians": "2 Corinthians",
  "1st Thessalonians": "1 Thessalonians",
  "2nd Thessalonians": "2 Thessalonians",
  "1st Timothy": "1 Timothy",
  "2nd Timothy": "2 Timothy",
  "1st Peter": "1 Peter",
  "2nd Peter": "2 Peter",
  "1st John": "1 John",
  "2nd John": "2 John",
  "3rd John": "3 John",
};

// bookNum in SQLite -> English book name mapping
const BOOK_NUM_TO_NAME: Record<number, string> = {};
Object.entries(BOOK_ORDER).forEach(([name, data]) => {
  BOOK_NUM_TO_NAME[data.order] = name;
});

interface ParsedVerse {
  book: string;
  chapter: number;
  verse_number: number;
  text: string;
}

function isChapterStartingVerse(textAfterNum: string): boolean {
  // Skip leading non-alpha chars (brackets, parens, etc.)
  const cleanText = textAfterNum.replace(/^[^A-Za-z]+/, '');
  const words = cleanText.match(/[A-Za-z]+/g);
  if (!words || words.length < 1) return false;
  
  // First word is ALL CAPS with 2+ letters: "THUS", "NOW", "IN", "HOW", "BLESSED"
  if (words[0].length >= 2 && words[0] === words[0].toUpperCase()) return true;
  
  // First word is single uppercase letter + second word is ALL CAPS: "A PRAYER"
  if (words.length >= 2 && words[0] === words[0].toUpperCase() && 
      words[1].length >= 2 && words[1] === words[1].toUpperCase()) return true;
  
  return false;
}

function parseEnglishBible(content: string): ParsedVerse[] {
  const verses: ParsedVerse[] = [];
  const lines = content.split("\n");
  
  let currentBook = "";
  let currentChapter = 0;
  let lastVerseNum = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    
    if (trimmed.includes("The Amplified Bible")) continue;
    if (trimmed === "The Old Testament" || trimmed === "The New Testament") continue;
    
    // Check for book names
    const matchedBook = ENGLISH_BOOKS.find(book => trimmed === book);
    const aliasMatch = !matchedBook ? BOOK_ALIASES[trimmed] : undefined;
    if (matchedBook || aliasMatch) {
      currentBook = aliasMatch || matchedBook!;
      currentChapter = 0;
      lastVerseNum = 0;
      continue;
    }
    
    if (!currentBook) continue;
    
    // Handle "PSALM X" chapter markers (Psalms uses explicit markers)
    const psalmMatch = trimmed.match(/^PSALM\s+(\d+)/);
    if (psalmMatch && currentBook === "Psalms") {
      currentChapter = parseInt(psalmMatch[1], 10);
      lastVerseNum = 0;
      continue;
    }
    
    // Parse verse lines: number followed by text
    const verseMatch = trimmed.match(/^(\d+)(.+)/);
    if (verseMatch) {
      const num = parseInt(verseMatch[1], 10);
      const text = verseMatch[2].trim();
      
      if (text.length < 10) continue;
      
      // Detect chapter-starting verses:
      // 1. ALL CAPS pattern at start: "THUS THE", "NOW THE", "[OH, I", "A PRAYER"
      // 2. Number went backwards (e.g., verse 17 → 2 must be new chapter)
      const capsStart = isChapterStartingVerse(verseMatch[2]);
      const numberWentBack = num < lastVerseNum && lastVerseNum > 3;
      const isNewChapter = (capsStart || numberWentBack) && num !== lastVerseNum + 1;
      
      if (currentChapter === 0) {
        // First verse in the book — number is the chapter
        currentChapter = num;
        lastVerseNum = 1;
        verses.push({ book: currentBook, chapter: currentChapter, verse_number: 1, text });
      } else if (isNewChapter) {
        currentChapter = num;
        lastVerseNum = 1;
        verses.push({ book: currentBook, chapter: currentChapter, verse_number: 1, text });
      } else {
        lastVerseNum = num;
        verses.push({ book: currentBook, chapter: currentChapter, verse_number: num, text });
      }
    }
  }
  
  return verses;
}

// Parse Malayalam Bible from SQLite .db file using sql.js
async function parseMalayalamFromSqlite(dbBuffer: ArrayBuffer): Promise<Map<string, string>> {
  const SQL = await initSqlJs({
    locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
  });
  
  const db: SqlJsDatabase = new SQL.Database(new Uint8Array(dbBuffer));
  
  // Query all words ordered by position
  const result = db.exec(
    "SELECT word, bookNum, chNum, verseNum FROM words ORDER BY bookNum, chNum, verseNum, wordId"
  );
  
  const verseMap = new Map<string, string>();
  
  if (result.length > 0) {
    const rows = result[0].values;
    let currentKey = "";
    let currentWords: string[] = [];
    
    for (const row of rows) {
      const word = row[0] as string;
      const bookNum = row[1] as number;
      const chNum = row[2] as number;
      const verseNum = row[3] as number;
      const key = `${bookNum}:${chNum}:${verseNum}`;
      
      if (key !== currentKey) {
        if (currentKey && currentWords.length > 0) {
          verseMap.set(currentKey, currentWords.join(" "));
        }
        currentKey = key;
        currentWords = [word];
      } else {
        currentWords.push(word);
      }
    }
    
    // Don't forget the last verse
    if (currentKey && currentWords.length > 0) {
      verseMap.set(currentKey, currentWords.join(" "));
    }
  }
  
  db.close();
  return verseMap;
}

export default function Admin() {
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [verseCount, setVerseCount] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    async function checkCount() {
      const { count } = await supabase
        .from("verses")
        .select("*", { count: "exact", head: true });
      setVerseCount(count ?? 0);
    }
    checkCount();
  }, []);

  const handleAutoImport = async () => {
    setIsImporting(true);
    setProgress(0);
    setStatus("Fetching Bible files...");

    try {
      // Fetch English text and Malayalam SQLite db in parallel
      const [englishResponse, malayalamResponse] = await Promise.all([
        fetch("/data/english_bible.txt"),
        fetch("/data/malayalam.db"),
      ]);

      if (!englishResponse.ok) throw new Error("Failed to load English Bible file");
      if (!malayalamResponse.ok) throw new Error("Failed to load Malayalam database file");

      const [englishContent, malayalamBuffer] = await Promise.all([
        englishResponse.text(),
        malayalamResponse.arrayBuffer(),
      ]);

      setProgress(10);
      setStatus("Parsing English Bible...");

      const englishVerses = parseEnglishBible(englishContent);
      console.log(`Parsed ${englishVerses.length} English verses`);

      setProgress(25);
      setStatus("Parsing Malayalam Bible from database...");

      const malayalamVerses = await parseMalayalamFromSqlite(malayalamBuffer);
      console.log(`Parsed ${malayalamVerses.size} Malayalam verses`);

      setProgress(40);
      setStatus("Merging verses...");

      // Deduplicate English verses (keep first occurrence per book/chapter/verse)
      const seen = new Set<string>();
      const uniqueEnglish = englishVerses.filter((v) => {
        const key = `${v.book}:${v.chapter}:${v.verse_number}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      console.log(`Deduplicated: ${englishVerses.length} -> ${uniqueEnglish.length} English verses`);

      // Merge: use English structure, look up Malayalam by bookOrder:chapter:verse
      const mergedVerses = uniqueEnglish.map((v) => {
        const bookData = BOOK_ORDER[v.book];
        const bookNum = bookData?.order || 0;
        const mlKey = `${bookNum}:${v.chapter}:${v.verse_number}`;
        const malayalamText = malayalamVerses.get(mlKey) || "";

        return {
          book: v.book,
          book_malayalam: bookData?.malayalam || v.book,
          chapter: v.chapter,
          verse_number: v.verse_number,
          text_english: v.text,
          text_malayalam: malayalamText,
          book_order: bookNum,
        };
      });

      const withMalayalam = mergedVerses.filter(v => v.text_malayalam.length > 0).length;
      console.log(`Merged: ${mergedVerses.length} total, ${withMalayalam} with Malayalam text`);

      setProgress(50);
      setStatus("Clearing existing data...");

      await supabase
        .from("verses")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");

      setProgress(55);
      setStatus(`Uploading ${mergedVerses.length} verses...`);

      const batchSize = 500;
      for (let i = 0; i < mergedVerses.length; i += batchSize) {
        const batch = mergedVerses.slice(i, i + batchSize);
        const { error: insertError } = await supabase.from("verses").insert(batch);
        if (insertError) throw insertError;

        const pct = 55 + ((i + batchSize) / mergedVerses.length) * 45;
        setProgress(Math.min(pct, 100));
        setStatus(`Uploaded ${Math.min(i + batchSize, mergedVerses.length)} of ${mergedVerses.length} verses...`);
      }

      setProgress(100);
      setStatus(`Complete! ${withMalayalam} verses have Malayalam text.`);
      setVerseCount(mergedVerses.length);

      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["verses"] });

      toast({
        title: "Import complete",
        description: `Imported ${mergedVerses.length} verses (${withMalayalam} with Malayalam)`,
      });
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleClearData = async () => {
    if (!confirm("Are you sure you want to delete all verses? This cannot be undone.")) return;

    try {
      const { error } = await supabase
        .from("verses")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw error;

      setVerseCount(0);
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["verses"] });
      toast({ title: "Data cleared", description: "All verses have been deleted" });
    } catch (error) {
      toast({
        title: "Clear failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to Bible
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Bible Data Admin
            </CardTitle>
            <CardDescription>
              Import Bible data from English text file and Malayalam SQLite database.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {verseCount !== null && (
              <div className="rounded-lg bg-muted p-4">
                <p className="text-sm font-medium">Current Database Status</p>
                <p className="text-2xl font-bold">{verseCount.toLocaleString()} verses</p>
              </div>
            )}

            {isImporting && (
              <div className="space-y-2">
                <Progress value={progress} />
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {status}
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleAutoImport}
                disabled={isImporting}
                className="flex-1"
                data-import-btn
              >
                {isImporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                {isImporting ? "Importing..." : "Import Bible Data"}
              </Button>
              <Button
                variant="destructive"
                onClick={handleClearData}
                disabled={isImporting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear All
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Imports English Amplified Bible (.txt) and Malayalam MALOMB Bible (.db SQLite) with automatic verse matching.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

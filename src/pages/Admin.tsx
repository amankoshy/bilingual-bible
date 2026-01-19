import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, Trash2, Database, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

// Book order mapping for both English and Malayalam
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

// English book names to detect in file
const ENGLISH_BOOKS = Object.keys(BOOK_ORDER);

interface ParsedVerse {
  book: string;
  chapter: number;
  verse_number: number;
  text: string;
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
    
    // Skip header lines
    if (trimmed.includes("The Amplified Bible")) continue;
    if (trimmed === "The Old Testament" || trimmed === "The New Testament") continue;
    
    // Check if this line is a book name
    const matchedBook = ENGLISH_BOOKS.find(book => trimmed === book);
    if (matchedBook) {
      currentBook = matchedBook;
      currentChapter = 0;
      lastVerseNum = 0;
      continue;
    }
    
    if (!currentBook) continue;
    
    // Parse verse - format is "{number}{text}"
    const verseMatch = trimmed.match(/^(\d+)(.+)/);
    if (verseMatch) {
      const num = parseInt(verseMatch[1], 10);
      const text = verseMatch[2].trim();
      
      // Skip if text is too short
      if (text.length < 10) continue;
      
      // Determine if this is a chapter marker or verse
      // Chapter marker: when num equals currentChapter + 1 AND we just finished a chapter (lastVerseNum > 1)
      // OR when this is the first verse of a book (currentChapter === 0)
      
      if (currentChapter === 0) {
        // First line after book name - this is chapter 1, verse 1
        currentChapter = num; // Should be 1
        lastVerseNum = 1;
        verses.push({
          book: currentBook,
          chapter: currentChapter,
          verse_number: 1,
          text: text,
        });
      } else if (num === currentChapter + 1 && lastVerseNum > 5) {
        // New chapter detected - num is the chapter number, not verse
        // E.g., after verse 31 of chapter 1, we see "2THUS..." which starts chapter 2
        currentChapter = num;
        lastVerseNum = 1;
        verses.push({
          book: currentBook,
          chapter: currentChapter,
          verse_number: 1,
          text: text,
        });
      } else {
        // Regular verse number
        lastVerseNum = num;
        verses.push({
          book: currentBook,
          chapter: currentChapter,
          verse_number: num,
          text: text,
        });
      }
    }
  }
  
  return verses;
}

function parseMalayalamBible(content: string): Map<string, string> {
  const verseMap = new Map<string, string>();
  const lines = content.split("\n");
  
  // Build reverse mapping
  const malayalamToEnglish: Record<string, string> = {};
  for (const [english, data] of Object.entries(BOOK_ORDER)) {
    malayalamToEnglish[data.malayalam] = english;
  }
  
  let currentBook = "";
  let currentChapter = 0;
  let lineBuffer = "";
  
  // Start after table of contents (around line 90)
  for (let i = 88; i < lines.length; i++) {
    const line = lines[i];
    
    // Look for chapter headers like "1. അദ്ധ്യായം"
    const chapterMatch = line.match(/^(\d+)\.\s*അദ്ധ/);
    if (chapterMatch) {
      currentChapter = parseInt(chapterMatch[1], 10);
      continue;
    }
    
    // Accumulate text and look for verse numbers
    lineBuffer += " " + line;
    
    // Extract verses from accumulated text
    // Look for patterns like "2 text" or "3text"
    const versePattern = /(\d+)\s*([^\d]+)/g;
    let match;
    
    while ((match = versePattern.exec(lineBuffer)) !== null) {
      const verseNum = parseInt(match[1], 10);
      let text = match[2].trim();
      
      // Clean up text - remove footnote markers and extra whitespace
      text = text.replace(/[†‡]/g, "").replace(/\s+/g, " ").trim();
      
      if (currentChapter > 0 && verseNum > 0 && text.length > 5) {
        // For now, store with a generic key - we'll match by position
        // This is a simplified approach
      }
    }
    
    // Clear buffer periodically
    if (lineBuffer.length > 1000) {
      lineBuffer = line;
    }
  }
  
  return verseMap;
}

export default function Admin() {
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [verseCount, setVerseCount] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check existing verse count on load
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
      // Fetch both files from public directory
      const [englishResponse, malayalamResponse] = await Promise.all([
        fetch("/data/english_bible.txt"),
        fetch("/data/malayalam_bible.txt"),
      ]);

      if (!englishResponse.ok || !malayalamResponse.ok) {
        throw new Error("Failed to load Bible files");
      }

      const [englishContent, malayalamContent] = await Promise.all([
        englishResponse.text(),
        malayalamResponse.text(),
      ]);

      setProgress(15);
      setStatus("Parsing English Bible...");

      const englishVerses = parseEnglishBible(englishContent);
      console.log(`Parsed ${englishVerses.length} English verses`);

      setProgress(30);
      setStatus("Creating merged verses...");

      // Create verses with both languages
      // For now, we'll use the English structure and add placeholder Malayalam
      const mergedVerses = englishVerses.map((v) => {
        const bookData = BOOK_ORDER[v.book];
        return {
          book: v.book,
          book_malayalam: bookData?.malayalam || v.book,
          chapter: v.chapter,
          verse_number: v.verse_number,
          text_english: v.text,
          text_malayalam: "", // Malayalam parsing is complex, will add later
          book_order: bookData?.order || 0,
        };
      });

      setProgress(40);
      setStatus("Clearing existing data...");

      // Clear existing verses
      await supabase
        .from("verses")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");

      setProgress(50);
      setStatus(`Uploading ${mergedVerses.length} verses...`);

      // Insert in batches
      const batchSize = 500;
      for (let i = 0; i < mergedVerses.length; i += batchSize) {
        const batch = mergedVerses.slice(i, i + batchSize);
        const { error: insertError } = await supabase
          .from("verses")
          .insert(batch);

        if (insertError) throw insertError;

        const progressPercent = 50 + ((i + batchSize) / mergedVerses.length) * 50;
        setProgress(Math.min(progressPercent, 100));
        setStatus(`Uploaded ${Math.min(i + batchSize, mergedVerses.length)} of ${mergedVerses.length} verses...`);
      }

      setProgress(100);
      setStatus("Complete!");
      setVerseCount(mergedVerses.length);

      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["verses"] });

      toast({
        title: "Import complete",
        description: `Successfully imported ${mergedVerses.length} verses`,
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
    if (!confirm("Are you sure you want to delete all verses? This cannot be undone.")) {
      return;
    }

    try {
      const { error } = await supabase
        .from("verses")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");

      if (error) throw error;

      setVerseCount(0);
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["verses"] });

      toast({
        title: "Data cleared",
        description: "All verses have been deleted",
      });
    } catch (error) {
      console.error("Clear error:", error);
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
              Import Bible data from pre-loaded text files. Both English (Amplified) and Malayalam translations will be imported.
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
              Note: This will import verses from the English Amplified Bible with Malayalam book names. 
              Malayalam verse text parsing is in progress.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

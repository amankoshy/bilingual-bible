import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, Trash2, Check } from "lucide-react";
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
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Check for book name (all caps, possibly with numbers)
    const bookMatch = trimmed.match(/^([A-Z][A-Z\s]+[A-Z])$/);
    if (bookMatch) {
      const potentialBook = bookMatch[1].trim();
      // Convert to title case and check if it's a known book
      const titleCase = potentialBook.split(" ").map(w => 
        w.charAt(0) + w.slice(1).toLowerCase()
      ).join(" ");
      
      // Handle numbered books
      const normalizedBook = titleCase
        .replace(/^(\d)\s+/, "$1 ")
        .replace("Song Of Solomon", "Song of Solomon");
      
      if (BOOK_ORDER[normalizedBook]) {
        currentBook = normalizedBook;
        currentChapter = 0;
        continue;
      }
    }
    
    // Check for chapter header
    const chapterMatch = trimmed.match(/^Chapter\s+(\d+)$/i);
    if (chapterMatch) {
      currentChapter = parseInt(chapterMatch[1], 10);
      continue;
    }
    
    // Parse verse (starts with number)
    const verseMatch = trimmed.match(/^(\d+)\s+(.+)$/);
    if (verseMatch && currentBook && currentChapter > 0) {
      verses.push({
        book: currentBook,
        chapter: currentChapter,
        verse_number: parseInt(verseMatch[1], 10),
        text: verseMatch[2].trim(),
      });
    }
  }
  
  return verses;
}

function parseMalayalamBible(content: string): ParsedVerse[] {
  const verses: ParsedVerse[] = [];
  const lines = content.split("\n");
  
  // Build reverse mapping from Malayalam to English
  const malayalamToEnglish: Record<string, string> = {};
  for (const [english, data] of Object.entries(BOOK_ORDER)) {
    malayalamToEnglish[data.malayalam] = english;
  }
  
  let currentBook = "";
  let currentChapter = 0;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Check for Malayalam book name
    for (const [malayalam, english] of Object.entries(malayalamToEnglish)) {
      if (trimmed === malayalam || trimmed.startsWith(malayalam + " ")) {
        currentBook = english;
        currentChapter = 0;
        break;
      }
    }
    
    // Check for chapter header (Malayalam format: "1. അദ്ധ്യായം" or just number)
    const chapterMatch = trimmed.match(/^(\d+)\.\s*അദ്ധ്യായം/);
    if (chapterMatch) {
      currentChapter = parseInt(chapterMatch[1], 10);
      continue;
    }
    
    // Parse verse (starts with number)
    const verseMatch = trimmed.match(/^(\d+)\s+(.+)$/);
    if (verseMatch && currentBook && currentChapter > 0) {
      verses.push({
        book: currentBook,
        chapter: currentChapter,
        verse_number: parseInt(verseMatch[1], 10),
        text: verseMatch[2].trim(),
      });
    }
  }
  
  return verses;
}

export default function Admin() {
  const [englishFile, setEnglishFile] = useState<File | null>(null);
  const [malayalamFile, setMalayalamFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleUpload = async () => {
    if (!englishFile || !malayalamFile) {
      toast({
        title: "Missing files",
        description: "Please select both English and Malayalam Bible files",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setProgress(0);
    setStatus("Reading files...");

    try {
      // Read both files
      const englishContent = await englishFile.text();
      const malayalamContent = await malayalamFile.text();

      setProgress(10);
      setStatus("Parsing English Bible...");

      const englishVerses = parseEnglishBible(englishContent);
      
      setProgress(20);
      setStatus("Parsing Malayalam Bible...");
      
      const malayalamVerses = parseMalayalamBible(malayalamContent);

      setProgress(30);
      setStatus("Matching verses...");

      // Create a map for quick lookup
      const malayalamMap = new Map<string, string>();
      for (const v of malayalamVerses) {
        const key = `${v.book}:${v.chapter}:${v.verse_number}`;
        malayalamMap.set(key, v.text);
      }

      // Merge verses
      const mergedVerses = englishVerses.map((v) => {
        const key = `${v.book}:${v.chapter}:${v.verse_number}`;
        const malayalamText = malayalamMap.get(key) || "";
        const bookData = BOOK_ORDER[v.book];
        
        return {
          book: v.book,
          book_malayalam: bookData?.malayalam || v.book,
          chapter: v.chapter,
          verse_number: v.verse_number,
          text_english: v.text,
          text_malayalam: malayalamText,
          book_order: bookData?.order || 0,
        };
      });

      setProgress(40);
      setStatus("Clearing existing data...");

      // Clear existing verses
      const { error: deleteError } = await supabase
        .from("verses")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");

      if (deleteError) throw deleteError;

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

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["verses"] });

      toast({
        title: "Upload complete",
        description: `Successfully uploaded ${mergedVerses.length} verses`,
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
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
            <CardTitle>Bible Data Admin</CardTitle>
            <CardDescription>
              Upload and manage Bible verse data. Upload both English (Amplified) and Malayalam (MALOMB) text files.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="english">English Bible (Amplified) - .txt file</Label>
                <Input
                  id="english"
                  type="file"
                  accept=".txt"
                  onChange={(e) => setEnglishFile(e.target.files?.[0] || null)}
                  disabled={isUploading}
                />
                {englishFile && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Check className="h-4 w-4 text-green-600" />
                    {englishFile.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="malayalam">Malayalam Bible (MALOMB) - .txt file (UTF-8)</Label>
                <Input
                  id="malayalam"
                  type="file"
                  accept=".txt"
                  onChange={(e) => setMalayalamFile(e.target.files?.[0] || null)}
                  disabled={isUploading}
                />
                {malayalamFile && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Check className="h-4 w-4 text-green-600" />
                    {malayalamFile.name}
                  </p>
                )}
              </div>
            </div>

            {isUploading && (
              <div className="space-y-2">
                <Progress value={progress} />
                <p className="text-sm text-muted-foreground">{status}</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleUpload}
                disabled={isUploading || !englishFile || !malayalamFile}
                className="flex-1"
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload & Process
              </Button>
              <Button
                variant="destructive"
                onClick={handleClearData}
                disabled={isUploading}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear All
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

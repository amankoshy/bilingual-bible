import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Book mapping English to Malayalam with proper order
const bookMapping: Record<string, { malayalam: string; order: number }> = {
  "Genesis": { malayalam: "ഉല്പത്തി", order: 1 },
  "Exodus": { malayalam: "പുറപ്പാട്", order: 2 },
  "Leviticus": { malayalam: "ലേവ്യപുസ്തകം", order: 3 },
  "Numbers": { malayalam: "സംഖ്യാപുസ്തകം", order: 4 },
  "Deuteronomy": { malayalam: "ആവർത്തനപുസ്തകം", order: 5 },
  "Joshua": { malayalam: "യോശുവ", order: 6 },
  "Judges": { malayalam: "ന്യായാധിപന്മാർ", order: 7 },
  "Ruth": { malayalam: "രൂത്ത്", order: 8 },
  "1 Samuel": { malayalam: "1 ശമൂവേൽ", order: 9 },
  "2 Samuel": { malayalam: "2 ശമൂവേൽ", order: 10 },
  "1 Kings": { malayalam: "1 രാജാക്കന്മാർ", order: 11 },
  "2 Kings": { malayalam: "2 രാജാക്കന്മാർ", order: 12 },
  "1 Chronicles": { malayalam: "1 ദിനവൃത്താന്തം", order: 13 },
  "2 Chronicles": { malayalam: "2 ദിനവൃത്താന്തം", order: 14 },
  "Ezra": { malayalam: "എസ്രാ", order: 15 },
  "Nehemiah": { malayalam: "നെഹെമ്യാവു", order: 16 },
  "Esther": { malayalam: "എസ്ഥേർ", order: 17 },
  "Job": { malayalam: "ഇയ്യോബ്", order: 18 },
  "Psalms": { malayalam: "സങ്കീർത്തനങ്ങൾ", order: 19 },
  "Proverbs": { malayalam: "സദൃശവാക്യങ്ങൾ", order: 20 },
  "Ecclesiastes": { malayalam: "സഭാപ്രസംഗി", order: 21 },
  "Song of Solomon": { malayalam: "ഉത്തമഗീതം", order: 22 },
  "Isaiah": { malayalam: "യെശയ്യാവ്", order: 23 },
  "Jeremiah": { malayalam: "യിരെമ്യാവു", order: 24 },
  "Lamentations": { malayalam: "വിലാപങ്ങൾ", order: 25 },
  "Ezekiel": { malayalam: "യെഹെസ്കേൽ", order: 26 },
  "Daniel": { malayalam: "ദാനീയേൽ", order: 27 },
  "Hosea": { malayalam: "ഹോശേയ", order: 28 },
  "Joel": { malayalam: "യോവേൽ", order: 29 },
  "Amos": { malayalam: "ആമോസ്", order: 30 },
  "Obadiah": { malayalam: "ഓബദ്യാവു", order: 31 },
  "Jonah": { malayalam: "യോനാ", order: 32 },
  "Micah": { malayalam: "മീഖാ", order: 33 },
  "Nahum": { malayalam: "നഹൂം", order: 34 },
  "Habakkuk": { malayalam: "ഹബക്കൂക്", order: 35 },
  "Zephaniah": { malayalam: "സെഫന്യാവു", order: 36 },
  "Haggai": { malayalam: "ഹഗ്ഗായി", order: 37 },
  "Zechariah": { malayalam: "സെഖര്യാവ്", order: 38 },
  "Malachi": { malayalam: "മലാഖി", order: 39 },
  "Matthew": { malayalam: "മത്തായി", order: 40 },
  "Mark": { malayalam: "മർക്കോസ്", order: 41 },
  "Luke": { malayalam: "ലൂക്കോസ്", order: 42 },
  "John": { malayalam: "യോഹന്നാൻ", order: 43 },
  "Acts": { malayalam: "അപ്പോ. പ്രവൃത്തികൾ", order: 44 },
  "Romans": { malayalam: "റോമർ", order: 45 },
  "1 Corinthians": { malayalam: "1 കൊരിന്ത്യർ", order: 46 },
  "2 Corinthians": { malayalam: "2 കൊരിന്ത്യർ", order: 47 },
  "Galatians": { malayalam: "ഗലാത്യർ", order: 48 },
  "Ephesians": { malayalam: "എഫെസ്യർ", order: 49 },
  "Philippians": { malayalam: "ഫിലിപ്യർ", order: 50 },
  "Colossians": { malayalam: "കൊലൊസ്സ്യർ", order: 51 },
  "1 Thessalonians": { malayalam: "1 തെസ്സലോനിക്യർ", order: 52 },
  "2 Thessalonians": { malayalam: "2 തെസ്സലോനിക്യർ", order: 53 },
  "1 Timothy": { malayalam: "1 തിമൊഥെയൊസ്", order: 54 },
  "2 Timothy": { malayalam: "2 തിമൊഥെയൊസ്", order: 55 },
  "Titus": { malayalam: "തീത്തോസ്", order: 56 },
  "Philemon": { malayalam: "ഫിലേമോൻ", order: 57 },
  "Hebrews": { malayalam: "എബ്രായർ", order: 58 },
  "James": { malayalam: "യാക്കോബ്", order: 59 },
  "1 Peter": { malayalam: "1 പത്രോസ്", order: 60 },
  "2 Peter": { malayalam: "2 പത്രോസ്", order: 61 },
  "1 John": { malayalam: "1 യോഹന്നാൻ", order: 62 },
  "2 John": { malayalam: "2 യോഹന്നാൻ", order: 63 },
  "3 John": { malayalam: "3 യോഹന്നാൻ", order: 64 },
  "Jude": { malayalam: "യൂദാ", order: 65 },
  "Revelation": { malayalam: "വെളിപാട്", order: 66 },
};

// English book names that appear in the file
const englishBooks = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy",
  "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel",
  "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles",
  "Ezra", "Nehemiah", "Esther", "Job", "Psalms", "Proverbs",
  "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah",
  "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah",
  "Haggai", "Zechariah", "Malachi",
  "Matthew", "Mark", "Luke", "John", "Acts", "Romans",
  "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
  "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians",
  "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews",
  "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John",
  "Jude", "Revelation"
];

interface ParsedVerse {
  book: string;
  bookMalayalam: string;
  bookOrder: number;
  chapter: number;
  verseNumber: number;
  textEnglish: string;
  textMalayalam: string;
}

function parseEnglishBible(content: string): Map<string, { chapter: number; verse: number; text: string }[]> {
  const lines = content.split('\n');
  const verses = new Map<string, { chapter: number; verse: number; text: string }[]>();
  
  let currentBook = "";
  let currentChapter = 1;
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;
    
    // Check if it's a book name
    const isBookName = englishBooks.find(book => 
      trimmedLine === book || 
      trimmedLine === `The Amplified Bible The Old Testament` ||
      trimmedLine === `The Amplified Bible New Testament`
    );
    
    if (englishBooks.includes(trimmedLine)) {
      currentBook = trimmedLine;
      currentChapter = 1;
      if (!verses.has(currentBook)) {
        verses.set(currentBook, []);
      }
      continue;
    }
    
    if (!currentBook || trimmedLine.startsWith('The Amplified Bible')) continue;
    
    // Parse verse: starts with chapter number or verse number
    const verseMatch = trimmedLine.match(/^(\d+)(.+)/);
    if (verseMatch) {
      const num = parseInt(verseMatch[1]);
      const text = verseMatch[2].trim();
      
      // Determine if this is a new chapter or a verse
      // If the number is 1 and we have verses already, check if it's starting new chapter
      const bookVerses = verses.get(currentBook) || [];
      
      if (num === 1 && bookVerses.length > 0) {
        // Check if previous verse was high number (end of chapter)
        const lastVerse = bookVerses[bookVerses.length - 1];
        if (lastVerse && lastVerse.verse > 5) {
          currentChapter++;
        }
      }
      
      // Actually, looking at the format, the chapter number appears at start of first verse
      // Let's use simpler logic: verse 1 after a verse > 20 means new chapter
      if (bookVerses.length > 0) {
        const lastVerse = bookVerses[bookVerses.length - 1];
        if (num === 1 && lastVerse.verse > 10) {
          currentChapter++;
        } else if (num < lastVerse.verse && num === 1) {
          currentChapter++;
        }
      }
      
      bookVerses.push({
        chapter: currentChapter,
        verse: num,
        text: text
      });
      verses.set(currentBook, bookVerses);
    }
  }
  
  return verses;
}

function parseMalayalamBible(content: string): Map<string, Map<number, Map<number, string>>> {
  const lines = content.split('\n');
  const verses = new Map<string, Map<number, Map<number, string>>>();
  
  let currentBook = "";
  let currentChapter = 0;
  let currentVerseText = "";
  let currentVerseNum = 0;
  
  // Malayalam book names from table of contents
  const malayalamBookNames = [
    "ഉലപ് ത്തി", "ഉലപ് ത്തത്തി", "പുറപ്പാട്", "േലവ്യപുസ്തകം", "സംഖ്യാപുസ്തകം",
    "ആവർത്തനപുസ്തകം", "േയാശുവ", "ന്യായാധിപന്മാർ", "രൂത്ത്",
    "ശമൂേവൽ", "രാജാക്കന്മാർ", "ദിനവൃത്താന്തം", "എ്രസാ",
    "െനെഹമ്യാവു", "എേസ്ഥർ", "ഇേയ്യാബ്", "സങ്കീർത്തനങ്ങൾ",
    "സദൃശവാക്യങ്ങൾ", "സഭാ്രപസംഗി", "ഉത്തമഗീതം", "െയശയ്യാവ്",
    "യിെരമ്യാവു", "വിലാപങ്ങൾ", "െയെഹേസ്കൽ", "ദാനീേയൽ",
    "േഹാേശയ", "േയാേവൽ", "ആേമാസ്", "ഓബദ്യാവു", "േയാനാ",
    "മീഖാ", "നഹൂം", "ഹബക്കൂൿ", "െസഫന്യാവു", "ഹഗ്ഗായി",
    "െസഖര്യാവ്", "മലാഖി", "മത്തായി", "മർെക്കാസ്", "ലൂേക്കാസ്",
    "േയാഹന്നാൻ", "അെപ്പാ", "േറാമർ", "െകാരിന്ത്യർ", "ഗലാത്യർ",
    "എെഫസ്യർ", "ഫിലിപ്യർ", "െകാെലാസ്സ്യർ", "െതസ്സേലാനിക്യർ",
    "തിെമാെഥെയാസ്", "തീെത്താസ്", "ഫിേലേമാൻ", "എ്രബായർ",
    "യാേക്കാബ്", "പെ്രതാസ്", "യൂദാ", "െവളിപാട്"
  ];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    
    // Skip header/TOC (first ~90 lines)
    if (i < 90) continue;
    
    // Check for chapter header like "1. അദ്ധ്യായം."
    const chapterMatch = trimmedLine.match(/^(\d+)\.\s*അദ്ധ/);
    if (chapterMatch) {
      currentChapter = parseInt(chapterMatch[1]);
      continue;
    }
    
    // Check for book name
    for (const bookName of malayalamBookNames) {
      if (trimmedLine.includes(bookName) && trimmedLine.length < 30) {
        currentBook = bookName;
        currentChapter = 1;
        if (!verses.has(currentBook)) {
          verses.set(currentBook, new Map());
        }
        break;
      }
    }
    
    // Extract verses - look for verse numbers
    if (currentBook && currentChapter > 0) {
      // Find all verse numbers in the line
      const verseMatches = trimmedLine.matchAll(/(\d+)\s*([^0-9]+)/g);
      for (const match of verseMatches) {
        const verseNum = parseInt(match[1]);
        const text = match[2].trim();
        
        if (verseNum > 0 && text.length > 5) {
          let bookMap = verses.get(currentBook);
          if (!bookMap) {
            bookMap = new Map();
            verses.set(currentBook, bookMap);
          }
          
          let chapterMap = bookMap.get(currentChapter);
          if (!chapterMap) {
            chapterMap = new Map();
            bookMap.set(currentChapter, chapterMap);
          }
          
          if (!chapterMap.has(verseNum)) {
            chapterMap.set(verseNum, text);
          }
        }
      }
    }
  }
  
  return verses;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { englishContent, malayalamContent } = await req.json();
    
    if (!englishContent || !malayalamContent) {
      return new Response(
        JSON.stringify({ error: "Both English and Malayalam content required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse both Bibles
    const englishVerses = parseEnglishBible(englishContent);
    const malayalamVerses = parseMalayalamBible(malayalamContent);
    
    const versesToInsert: any[] = [];
    
    // Match verses from English Bible (source of truth for structure)
    for (const [bookName, bookData] of englishVerses) {
      const mapping = bookMapping[bookName];
      if (!mapping) {
        console.log(`No mapping for book: ${bookName}`);
        continue;
      }
      
      for (const verse of bookData) {
        versesToInsert.push({
          book: bookName,
          book_malayalam: mapping.malayalam,
          book_order: mapping.order,
          chapter: verse.chapter,
          verse_number: verse.verse,
          text_english: verse.text,
          text_malayalam: "" // Will be filled if we can match
        });
      }
    }
    
    console.log(`Parsed ${versesToInsert.length} verses from English Bible`);
    
    // Clear existing data
    await supabase.from('verses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    // Insert in batches
    const batchSize = 500;
    let inserted = 0;
    
    for (let i = 0; i < versesToInsert.length; i += batchSize) {
      const batch = versesToInsert.slice(i, i + batchSize);
      const { error } = await supabase.from('verses').insert(batch);
      
      if (error) {
        console.error(`Error inserting batch ${i / batchSize}:`, error);
        throw error;
      }
      
      inserted += batch.length;
      console.log(`Inserted ${inserted} / ${versesToInsert.length} verses`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        totalVerses: versesToInsert.length,
        message: `Successfully imported ${versesToInsert.length} verses`
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Import error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

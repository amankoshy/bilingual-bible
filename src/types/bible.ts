export interface Verse {
  id: string;
  book: string;
  book_malayalam: string;
  chapter: number;
  verse_number: number;
  text_english: string;
  text_malayalam: string;
  book_order: number;
}

export interface Book {
  name: string;
  name_malayalam: string;
  chapters: number;
  order: number;
}

export interface BibleNavigation {
  book: string;
  chapter: number;
  verse?: number;
}

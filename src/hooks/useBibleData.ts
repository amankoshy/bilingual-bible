import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Verse, Book } from "@/types/bible";

import booksData from "@/data/books.json";

const STATIC_BOOKS = booksData as Book[];

/** Book list is bundled with the app so it is available instantly. */
export function useBooks() {
  return { data: STATIC_BOOKS, isLoading: false };
}

export function useBooksFromDb() {
  return useQuery({
    queryKey: ["books-db"],
    queryFn: async (): Promise<Book[]> => {
      // Fetch all rows in pages to avoid the 1000-row default limit
      let allRows: { book: string; book_malayalam: string; book_order: number; chapter: number }[] = [];
      const pageSize = 1000;
      let from = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from("verses")
          .select("book, book_malayalam, book_order, chapter")
          .order("book_order", { ascending: true })
          .order("chapter", { ascending: true })
          .range(from, from + pageSize - 1);

        if (error) throw error;
        if (data) {
          allRows = allRows.concat(data);
          hasMore = data.length === pageSize;
          from += pageSize;
        } else {
          hasMore = false;
        }
      }

      // Group by book and find max chapter
      const bookMap = new Map<string, Book>();
      
      allRows.forEach((row) => {
        const existing = bookMap.get(row.book);
        if (!existing) {
          bookMap.set(row.book, {
            name: row.book,
            name_malayalam: row.book_malayalam,
            chapters: row.chapter,
            order: row.book_order,
          });
        } else if (row.chapter > existing.chapters) {
          existing.chapters = row.chapter;
        }
      });

      return Array.from(bookMap.values()).sort((a, b) => a.order - b.order);
    },
  });
}

export function useVerses(book: string, chapter: number) {
  return useQuery({
    queryKey: ["verses", book, chapter],
    queryFn: async (): Promise<Verse[]> => {
      const { data, error } = await supabase
        .from("verses")
        .select("*")
        .eq("book", book)
        .eq("chapter", chapter)
        .order("verse_number", { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!book && chapter > 0,
  });
}

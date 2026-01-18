import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Verse, Book } from "@/types/bible";

export function useBooks() {
  return useQuery({
    queryKey: ["books"],
    queryFn: async (): Promise<Book[]> => {
      const { data, error } = await supabase
        .from("verses")
        .select("book, book_malayalam, book_order, chapter")
        .order("book_order", { ascending: true })
        .order("chapter", { ascending: true });

      if (error) throw error;

      // Group by book and find max chapter
      const bookMap = new Map<string, Book>();
      
      data?.forEach((row) => {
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

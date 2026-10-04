import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const slugify = (book: string) =>
  book.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Returns the paraphrased commentary for a chapter (falls back to book overview "0"). */
export function useCommentary(book: string, chapter: number, enabled: boolean) {
  return useQuery({
    queryKey: ["commentary-paraphrase", book, chapter],
    queryFn: async (): Promise<{ text: string; isIntro: boolean }> => {
      const res = await fetch(`/commentary/${slugify(book)}.json`);
      const src: Record<string, string> = res.ok ? await res.json() : {};
      const key = src[String(chapter)] ? chapter : src["0"] ? 0 : -1;
      if (key < 0) return { text: "", isIntro: false };

      const { data: cached } = await supabase
        .from("commentary_paraphrase")
        .select("content")
        .eq("book", book)
        .eq("chapter", key)
        .maybeSingle();
      if (cached) return { text: cached.content, isIntro: key === 0 };

      const { data, error } = await supabase.functions.invoke("paraphrase-commentary", {
        body: { book, chapter: key },
      });
      if (error) {
        const status = (error as { context?: Response }).context?.status;
        if (status === 404) return { text: "", isIntro: false };
        throw new Error("Could not load the meaning right now. Please try again.");
      }
      if (!data?.content) return { text: "", isIntro: false };
      return { text: data.content, isIntro: key === 0 };
    },
    enabled: enabled && !!book,
    staleTime: Infinity,
    retry: false,
  });
}

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const slugify = (book: string) =>
  book.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const TIMEOUT_MS = 5000;

/** Returns the paraphrased commentary for a chapter (falls back to book overview "0").
 *  If the paraphrase isn't ready within 5s (or fails), shows the original commentary. */
export function useCommentary(book: string, chapter: number, enabled: boolean) {
  return useQuery({
    queryKey: ["commentary-paraphrase", book, chapter],
    queryFn: async (): Promise<{ text: string; isIntro: boolean }> => {
      const res = await fetch(`/commentary/${slugify(book)}.json`);
      const src: Record<string, string> = res.ok ? await res.json() : {};
      const key = src[String(chapter)] ? chapter : src["0"] ? 0 : -1;
      if (key < 0) return { text: "", isIntro: false };
      const isIntro = key === 0;
      const original = { text: src[String(key)] || "", isIntro };

      try {
        const { data: cached } = await supabase
          .from("commentary_paraphrase")
          .select("content")
          .eq("book", book)
          .eq("chapter", key)
          .maybeSingle();
        if (cached?.content) return { text: cached.content, isIntro };
      } catch {
        /* fall through */
      }

      // Keeps running in the background so the paraphrase gets saved for next time.
      const invoke = supabase.functions
        .invoke("paraphrase-commentary", { body: { book, chapter: key } })
        .then(({ data, error }) => (error || !data?.content ? null : (data.content as string)))
        .catch(() => null);
      const timeout = new Promise<null>((r) => setTimeout(() => r(null), TIMEOUT_MS));

      const content = await Promise.race([invoke, timeout]);
      return content ? { text: content, isIntro } : original;
    },
    enabled: enabled && !!book,
    staleTime: Infinity,
    retry: false,
  });
}

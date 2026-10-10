import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const slugify = (book: string) =>
  book.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Shows the original commentary instantly. If a simpler paraphrase is already
 *  cached it is shown instead; otherwise it is prepared in the background and
 *  swapped in automatically the moment it is ready. */
export function useCommentary(book: string, chapter: number, enabled: boolean) {
  const queryClient = useQueryClient();
  const queryKey = ["commentary-paraphrase", book, chapter];

  const query = useQuery({
    queryKey,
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

      // Show the original right away; prepare the paraphrase in the background
      // and swap it in when ready (it also gets saved for next time).
      supabase.functions
        .invoke("paraphrase-commentary", { body: { book, chapter: key } })
        .then(({ data, error }) => {
          if (!error && data?.content) {
            queryClient.setQueryData(queryKey, {
              text: data.content as string,
              isIntro,
            });
          }
        })
        .catch(() => null);

      return original;
    },
    enabled: enabled && !!book,
    staleTime: Infinity,
    retry: false,
  });

  // Reset scroll-free swap: nothing needed here, setQueryData triggers rerender.
  useEffect(() => {}, [query.data]);

  return query;
}

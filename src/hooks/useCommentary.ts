import { useQuery } from "@tanstack/react-query";

const slugify = (book: string) =>
  book.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function useCommentary(book: string, chapter: number, enabled: boolean) {
  return useQuery({
    queryKey: ["commentary", book],
    queryFn: async (): Promise<Record<string, string>> => {
      const res = await fetch(`/commentary/${slugify(book)}.json`);
      if (!res.ok) throw new Error("Commentary not found");
      return res.json();
    },
    enabled: enabled && !!book,
    staleTime: Infinity,
    select: (data) => data,
  });
}

export function pickCommentary(
  data: Record<string, string> | undefined,
  chapter: number
) {
  if (!data) return { chapterText: "", introText: "" };
  return {
    chapterText: data[String(chapter)] || "",
    introText: data["0"] || "",
  };
}

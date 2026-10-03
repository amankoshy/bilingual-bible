CREATE TABLE public.commentary_paraphrase (
  book text NOT NULL,
  chapter int NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (book, chapter)
);
GRANT SELECT ON public.commentary_paraphrase TO anon, authenticated;
GRANT ALL ON public.commentary_paraphrase TO service_role;
ALTER TABLE public.commentary_paraphrase ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read paraphrases" ON public.commentary_paraphrase FOR SELECT TO anon, authenticated USING (true);
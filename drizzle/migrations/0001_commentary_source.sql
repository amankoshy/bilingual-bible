CREATE TABLE public.commentary_source (
  book text NOT NULL,
  chapter int NOT NULL,
  content text NOT NULL,
  PRIMARY KEY (book, chapter)
);
GRANT ALL ON public.commentary_source TO service_role;
ALTER TABLE public.commentary_source ENABLE ROW LEVEL SECURITY;
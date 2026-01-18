-- Create a table for Bible verses
CREATE TABLE public.verses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  book TEXT NOT NULL,
  book_malayalam TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse_number INTEGER NOT NULL,
  text_english TEXT NOT NULL,
  text_malayalam TEXT NOT NULL,
  book_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(book, chapter, verse_number)
);

-- Create index for fast lookups
CREATE INDEX idx_verses_book_chapter ON public.verses(book, chapter);
CREATE INDEX idx_verses_book_order ON public.verses(book_order);

-- Enable Row Level Security
ALTER TABLE public.verses ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (Bible is public content)
CREATE POLICY "Anyone can read verses" 
ON public.verses 
FOR SELECT 
USING (true);

-- Create policy for admin insert (will be used during data ingestion)
CREATE POLICY "Allow insert for all" 
ON public.verses 
FOR INSERT 
WITH CHECK (true);

-- Create policy for admin delete
CREATE POLICY "Allow delete for all" 
ON public.verses 
FOR DELETE 
USING (true);
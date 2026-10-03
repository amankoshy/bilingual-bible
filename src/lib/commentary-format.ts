import booksData from "@/data/books.json";

export interface CommentaryBlock {
  reference: string | null;
  body: string;
}

const LEAD_REF = /^(\d+:\d+(?:[–—-]\d+(?::\d+)?)?(?:,\s*\d+)*)\s+/;

/**
 * Splits commentary into blocks, one per chapter-verse note. Paragraphs that
 * don't start with a verse reference are merged into the previous block so
 * cross-references never create their own box.
 */
export function formatCommentary(text: string): CommentaryBlock[] {
  const paras = text.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  const blocks: CommentaryBlock[] = [];
  for (const p of paras) {
    const m = p.match(LEAD_REF);
    if (m) {
      blocks.push({ reference: m[1], body: p.slice(m[0].length).trim() });
    } else if (blocks.length) {
      blocks[blocks.length - 1].body += " " + p;
    } else {
      blocks.push({ reference: null, body: p });
    }
  }
  return blocks;
}

/** Splits long bodies into readable paragraphs of a few sentences each. */
export function paragraphize(body: string, perParagraph = 3): string[] {
  const sentences = body.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)\s*/g) || [body];
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += perParagraph) {
    out.push(sentences.slice(i, i + perParagraph).join("").trim());
  }
  return out.filter(Boolean);
}

/* ---------- Cross-reference linking ---------- */

export interface RefTarget {
  book: string;
  chapter: number;
  verse: number;
}
export type Segment = { text: string; ref?: RefTarget };

const BOOKS = booksData as { name: string; chapters: number }[];
const OVERRIDES: Record<string, string> = {
  ps: "Psalms", psa: "Psalms", psalm: "Psalms", song: "Song of Solomon", jas: "James",
  phil: "Philippians", philem: "Philemon", phlm: "Philemon", jn: "John", judg: "Judges",
  jude: "Jude", ezek: "Ezekiel", ezr: "Ezra", mt: "Matthew", mk: "Mark", lk: "Luke",
};

function resolveBook(token: string): string | null {
  const t = token.replace(/\./g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const num = t.match(/^([1-3]) (.+)$/);
  const prefix = num ? num[1] + " " : "";
  const word = num ? num[2] : t;
  if (OVERRIDES[word]) {
    const name = prefix + OVERRIDES[word];
    return BOOKS.some((b) => b.name === name) ? name : prefix ? null : OVERRIDES[word];
  }
  if (word.length < 2) return null;
  const hit = BOOKS.find((b) => b.name.toLowerCase().startsWith(prefix + word));
  return hit ? hit.name : null;
}

const REF_RE = /(?:\b((?:[1-3]\s)?[A-Z][a-z]+\.?(?:\sof\s[A-Z][a-z]+)?)\s)?(\d{1,3}):(\d{1,3})(?:[–—-]\d+(?::\d+)?)?/g;

export function linkReferences(text: string, currentBook: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  REF_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = REF_RE.exec(text)) !== null) {
    const resolved = m[1] ? resolveBook(m[1]) : null;
    const book = resolved ?? currentBook;
    // If a capitalised word preceded but isn't a book, link only the numbers.
    const start = m[1] && !resolved ? m.index + m[1].length + 1 : m.index;
    const chapter = +m[2];
    const verse = +m[3];
    const info = BOOKS.find((b) => b.name === book);
    if (!info || chapter < 1 || chapter > info.chapters || verse < 1) continue;
    if (start > last) out.push({ text: text.slice(last, start) });
    out.push({ text: text.slice(start, m.index + m[0].length), ref: { book, chapter, verse } });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

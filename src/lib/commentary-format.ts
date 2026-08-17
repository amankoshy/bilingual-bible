export interface CommentaryBlock {
  reference: string | null;
  keyword: string | null;
  body: string;
}

const REF = /(^|(?:[.!?”"]\s+))(\d+:\d+(?:[–—-]\d+(?::\d+)?)?(?:,\s*\d+)*)\s+/g;

/**
 * Splits MacArthur-style commentary text into readable blocks:
 * an optional verse reference, an optional leading keyword phrase and the body.
 */
export function formatCommentary(text: string): CommentaryBlock[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];

  const starts: { index: number; ref: string; end: number }[] = [];
  REF.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = REF.exec(clean)) !== null) {
    const refStart = m.index + m[1].length;
    starts.push({ index: refStart, ref: m[2], end: refStart + m[0].length - m[1].length });
  }

  const blocks: CommentaryBlock[] = [];

  if (starts.length === 0 || starts[0].index > 0) {
    const head = clean.slice(0, starts.length ? starts[0].index : clean.length).trim();
    if (head) blocks.push({ reference: null, ...splitKeyword(head) });
  }

  starts.forEach((s, i) => {
    const bodyEnd = i + 1 < starts.length ? starts[i + 1].index : clean.length;
    const body = clean.slice(s.end, bodyEnd).trim();
    if (body) blocks.push({ reference: s.ref, ...splitKeyword(body) });
  });

  return blocks;
}

function splitKeyword(body: string): { keyword: string | null; body: string } {
  const dot = body.indexOf(". ");
  if (dot > 0 && dot <= 45) {
    return { keyword: body.slice(0, dot), body: body.slice(dot + 2).trim() };
  }
  return { keyword: null, body };
}

/** Splits long bodies into readable paragraphs of a few sentences each. */
export function paragraphize(body: string, perParagraph = 3): string[] {
  const sentences = body.match(/[^.!?]+[.!?]*\s*/g) || [body];
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += perParagraph) {
    out.push(sentences.slice(i, i + perParagraph).join("").trim());
  }
  return out.filter(Boolean);
}

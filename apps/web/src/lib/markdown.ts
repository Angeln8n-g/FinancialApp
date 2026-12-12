export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; children: InlineToken[] }
  | { type: 'italic'; children: InlineToken[] }
  | { type: 'code'; value: string }
  | { type: 'link'; text: InlineToken[]; href: string }
  | { type: 'citation'; id: string };

export type TableAlign = 'left' | 'center' | 'right';

export interface ListItemNode {
  tokens: InlineToken[];
  children?: {
    ordered: boolean;
    items: InlineToken[][];
  };
}

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string; id: string; tokens: InlineToken[] }
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'blockquote'; paragraphs: InlineToken[][] }
  | { type: 'list'; ordered: boolean; items: ListItemNode[] }
  | { type: 'table'; headers: InlineToken[][]; alignments: TableAlign[]; rows: InlineToken[][][] }
  | { type: 'code'; language?: string; code: string }
  | { type: 'hr' };

export interface FrontmatterResult {
  data: Record<string, unknown>;
  content: string;
}

export function slugifyHeading(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function unquoteYamlScalar(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'");
  }
  return trimmed;
}

function parseYamlValue(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    const items: string[] = [];
    let current = '';
    let quote: '"' | "'" | null = null;

    for (let i = 0; i < inner.length; i += 1) {
      const ch = inner[i];
      if ((ch === '"' || ch === "'") && inner[i - 1] !== '\\') {
        if (quote === ch) {
          quote = null;
        } else if (!quote) {
          quote = ch;
        }
        current += ch;
      } else if (ch === ',' && !quote) {
        if (current.trim()) {
          items.push(unquoteYamlScalar(current));
        }
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) {
      items.push(unquoteYamlScalar(current));
    }
    return items;
  }

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return unquoteYamlScalar(trimmed);
  }

  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }

  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;

  return trimmed;
}

export function parseFrontmatter(markdown: string): FrontmatterResult {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: normalized };
  }

  const rawFrontmatter = match[1];
  const body = match[2];
  const data: Record<string, unknown> = {};
  const lines = rawFrontmatter.split('\n');

  let currentArrayKey: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    if (currentArrayKey && /^\s*-\s+/.test(line)) {
      const itemValue = line.replace(/^\s*-\s+/, '').trim();
      const existing = data[currentArrayKey];
      if (Array.isArray(existing)) {
        existing.push(unquoteYamlScalar(itemValue));
      }
      continue;
    }

    const keyMatch = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (keyMatch) {
      const key = keyMatch[1];
      const rawVal = keyMatch[2].trim();
      if (!rawVal) {
        data[key] = [];
        currentArrayKey = key;
      } else {
        currentArrayKey = null;
        data[key] = parseYamlValue(rawVal);
      }
    }
  }

  return { data, content: body };
}

export function parseInlineTokens(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let i = 0;

  const pushTextWithAutoLinks = (value: string) => {
    if (!value) return;

    const urlRegex = /https?:\/\/[^\s<>()]+(?:\([^\s<>()]*\)[^\s<>()]*)*/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = urlRegex.exec(value)) !== null) {
      if (match.index > lastIndex) {
        appendPlainText(value.slice(lastIndex, match.index));
      }

      let rawUrl = match[0];
      let trailing = '';
      while (/[.,;:!?]$/.test(rawUrl)) {
        trailing = rawUrl.slice(-1) + trailing;
        rawUrl = rawUrl.slice(0, -1);
      }

      if (rawUrl) {
        tokens.push({
          type: 'link',
          text: [{ type: 'text', value: rawUrl }],
          href: rawUrl,
        });
      }
      if (trailing) {
        appendPlainText(trailing);
      }

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < value.length) {
      appendPlainText(value.slice(lastIndex));
    }
  };

  const appendPlainText = (value: string) => {
    if (!value) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === 'text') {
      prev.value += value;
    } else {
      tokens.push({ type: 'text', value });
    }
  };

  while (i < input.length) {
    // Escaped character
    if (input[i] === '\\' && i + 1 < input.length) {
      appendPlainText(input[i + 1]);
      i += 2;
      continue;
    }

    // Inline code `...` (also recognizes `[S#]` citation syntax)
    if (input[i] === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        const codeContent = input.slice(i + 1, end);
        const citationMatch = codeContent.trim().match(/^\[(S\d+(?:\s*,\s*S\d+)*)\]$/);
        if (citationMatch) {
          const ids = citationMatch[1]
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean);
          ids.forEach((id, idx) => {
            tokens.push({ type: 'citation', id });
            if (idx < ids.length - 1) {
              appendPlainText(' ');
            }
          });
        } else {
          tokens.push({ type: 'code', value: codeContent });
        }
        i = end + 1;
        continue;
      }
    }

    // Bold **...**
    if (input.startsWith('**', i)) {
      const end = input.indexOf('**', i + 2);
      if (end !== -1 && end > i + 2) {
        const inner = input.slice(i + 2, end);
        tokens.push({ type: 'bold', children: parseInlineTokens(inner) });
        i = end + 2;
        continue;
      }
    }

    // Italic *...* (single asterisk)
    if (input[i] === '*' && !input.startsWith('**', i)) {
      let end = -1;
      for (let j = i + 1; j < input.length; j += 1) {
        if (input[j] === '\\') {
          j += 1;
          continue;
        }
        if (input.startsWith('**', j)) {
          j += 1;
          continue;
        }
        if (input[j] === '*') {
          end = j;
          break;
        }
      }
      if (end !== -1 && end > i + 1) {
        const inner = input.slice(i + 1, end);
        tokens.push({ type: 'italic', children: parseInlineTokens(inner) });
        i = end + 1;
        continue;
      }
    }

    // Links [text](url) or Citation badges [S#] / [S1, S2]
    if (input[i] === '[') {
      const closeBracket = input.indexOf(']', i + 1);
      if (closeBracket !== -1) {
        const bracketContent = input.slice(i + 1, closeBracket);

        // Check Markdown link [text](url)
        if (input[closeBracket + 1] === '(') {
          let depth = 0;
          let closeParen = -1;
          for (let j = closeBracket + 1; j < input.length; j += 1) {
            if (input[j] === '(') depth += 1;
            else if (input[j] === ')') {
              depth -= 1;
              if (depth === 0) {
                closeParen = j;
                break;
              }
            }
          }
          if (closeParen !== -1) {
            const href = input.slice(closeBracket + 2, closeParen).trim();
            tokens.push({
              type: 'link',
              text: parseInlineTokens(bracketContent),
              href,
            });
            i = closeParen + 1;
            continue;
          }
        }

        // Check citation reference [S1] or [S1, S2]
        if (/^S\d+(\s*,\s*S\d+)*$/.test(bracketContent.trim())) {
          const ids = bracketContent
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean);
          ids.forEach((id, idx) => {
            tokens.push({ type: 'citation', id });
            if (idx < ids.length - 1) {
              appendPlainText(' ');
            }
          });
          i = closeBracket + 1;
          continue;
        }
      }
    }

    // Read plain text up to the next special character to enable URL auto-linking
    let nextSpecial = i + 1;
    while (
      nextSpecial < input.length &&
      input[nextSpecial] !== '\\' &&
      input[nextSpecial] !== '`' &&
      input[nextSpecial] !== '*' &&
      input[nextSpecial] !== '['
    ) {
      nextSpecial += 1;
    }
    pushTextWithAutoLinks(input.slice(i, nextSpecial));
    i = nextSpecial;
  }

  return tokens;
}

function splitTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);

  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i += 1;
    } else if (trimmed[i] === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += trimmed[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell.trim()));
}

function parseTableAlignments(line: string): TableAlign[] {
  return splitTableRow(line).map((cell) => {
    const c = cell.trim();
    const startsColon = c.startsWith(':');
    const endsColon = c.endsWith(':');
    if (startsColon && endsColon) return 'center';
    if (endsColon) return 'right';
    return 'left';
  });
}

function isHorizontalRule(line: string): boolean {
  return /^(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim());
}

function isHeadingLine(line: string): boolean {
  return /^#{1,4}\s+/.test(line);
}

function isBlockquoteLine(line: string): boolean {
  return /^\s*>/.test(line);
}

function isUnorderedListLine(line: string): boolean {
  return /^\s{0,3}[-*]\s+/.test(line);
}

function isOrderedListLine(line: string): boolean {
  return /^\s{0,3}\d+\.\s+/.test(line);
}

function isNestedListLine(line: string): boolean {
  return /^(?:\t|\s{2,})(?:[-*]|\d+\.)\s+/.test(line);
}

function isFencedCodeStart(line: string): boolean {
  return /^```/.test(line.trim());
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const line = lines[idx];
    const trimmed = line.trim();

    if (!trimmed) {
      idx += 1;
      continue;
    }

    // Fenced code block
    if (isFencedCodeStart(line)) {
      const language = trimmed.slice(3).trim() || undefined;
      const codeLines: string[] = [];
      idx += 1;
      while (idx < lines.length && !lines[idx].trim().startsWith('```')) {
        codeLines.push(lines[idx]);
        idx += 1;
      }
      if (idx < lines.length && lines[idx].trim().startsWith('```')) {
        idx += 1;
      }
      blocks.push({
        type: 'code',
        language,
        code: codeLines.join('\n'),
      });
      continue;
    }

    // Horizontal rule
    if (isHorizontalRule(line)) {
      blocks.push({ type: 'hr' });
      idx += 1;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      const text = headingMatch[2].trim();
      blocks.push({
        type: 'heading',
        level,
        text,
        id: slugifyHeading(text),
        tokens: parseInlineTokens(text),
      });
      idx += 1;
      continue;
    }

    // Blockquote / Callout
    if (isBlockquoteLine(line)) {
      const quoteGroups: string[][] = [[]];
      while (idx < lines.length && isBlockquoteLine(lines[idx])) {
        const content = lines[idx].replace(/^\s*>\s?/, '');
        if (!content.trim()) {
          if (quoteGroups[quoteGroups.length - 1].length > 0) {
            quoteGroups.push([]);
          }
        } else {
          quoteGroups[quoteGroups.length - 1].push(content.trim());
        }
        idx += 1;
      }
      const paragraphs = quoteGroups
        .filter((g) => g.length > 0)
        .map((g) => parseInlineTokens(g.join(' ')));
      blocks.push({ type: 'blockquote', paragraphs });
      continue;
    }

    // GFM Table
    if (
      line.includes('|') &&
      idx + 1 < lines.length &&
      isTableSeparatorLine(lines[idx + 1])
    ) {
      const headerCells = splitTableRow(line).map((c) => parseInlineTokens(c));
      const alignments = parseTableAlignments(lines[idx + 1]);
      const rows: InlineToken[][][] = [];
      idx += 2;

      while (idx < lines.length) {
        const rowLine = lines[idx];
        if (!rowLine.trim() || !rowLine.includes('|')) {
          break;
        }
        const cells = splitTableRow(rowLine).map((c) => parseInlineTokens(c));
        while (cells.length < headerCells.length) {
          cells.push([]);
        }
        rows.push(cells.slice(0, headerCells.length));
        idx += 1;
      }

      blocks.push({
        type: 'table',
        headers: headerCells,
        alignments,
        rows,
      });
      continue;
    }

    // Unordered or Ordered List (with up to 1 nested level)
    if (isUnorderedListLine(line) || isOrderedListLine(line)) {
      const ordered = isOrderedListLine(line);
      const items: ListItemNode[] = [];

      while (idx < lines.length) {
        const currentLine = lines[idx];
        if (!currentLine.trim()) {
          // Look ahead to see if the list continues on next line
          if (
            idx + 1 < lines.length &&
            (ordered ? isOrderedListLine(lines[idx + 1]) : isUnorderedListLine(lines[idx + 1])) &&
            !isNestedListLine(lines[idx + 1])
          ) {
            idx += 1;
            continue;
          }
          break;
        }

        if (isNestedListLine(currentLine) && items.length > 0) {
          const nestedOrdered = /^\s*\d+\.\s+/.test(currentLine);
          const nestedItems: InlineToken[][] = [];
          while (idx < lines.length && isNestedListLine(lines[idx])) {
            const text = lines[idx].replace(/^(?:\t|\s{2,})(?:[-*]|\d+\.)\s+/, '').trim();
            nestedItems.push(parseInlineTokens(text));
            idx += 1;
          }
          items[items.length - 1].children = {
            ordered: nestedOrdered,
            items: nestedItems,
          };
          continue;
        }

        const isCurrentSameTopLevel = ordered
          ? isOrderedListLine(currentLine)
          : isUnorderedListLine(currentLine);

        if (!isCurrentSameTopLevel) {
          break;
        }

        const itemText = ordered
          ? currentLine.replace(/^\s{0,3}\d+\.\s+/, '').trim()
          : currentLine.replace(/^\s{0,3}[-*]\s+/, '').trim();
        items.push({ tokens: parseInlineTokens(itemText) });
        idx += 1;
      }

      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [];
    while (idx < lines.length) {
      const pLine = lines[idx];
      const pTrimmed = pLine.trim();
      if (
        !pTrimmed ||
        isFencedCodeStart(pLine) ||
        isHorizontalRule(pLine) ||
        isHeadingLine(pLine) ||
        isBlockquoteLine(pLine) ||
        isUnorderedListLine(pLine) ||
        isOrderedListLine(pLine) ||
        (pLine.includes('|') && idx + 1 < lines.length && isTableSeparatorLine(lines[idx + 1]))
      ) {
        break;
      }
      paragraphLines.push(pTrimmed);
      idx += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        tokens: parseInlineTokens(paragraphLines.join(' ')),
      });
    } else {
      idx += 1;
    }
  }

  return blocks;
}

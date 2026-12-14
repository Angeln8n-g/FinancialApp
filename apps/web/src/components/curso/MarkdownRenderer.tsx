import React from 'react';
import Link from 'next/link';
import { ExternalLink, Info } from 'lucide-react';
import {
  InlineToken,
  MarkdownBlock,
  parseInlineTokens,
  parseMarkdownBlocks,
  TableAlign,
} from '@/lib/markdown';

export interface MarkdownRendererProps {
  markdown: string;
  skipFirstH1?: boolean;
  citationHrefBase?: string;
  className?: string;
}

export interface InlineMarkdownProps {
  text: string;
  citationHrefBase?: string;
  disableLinks?: boolean;
}

function resolveInternalOrExternalHref(rawHref: string): {
  kind: 'internal' | 'hash' | 'external';
  href: string;
} {
  const href = rawHref.trim();

  if (href.startsWith('#')) {
    return { kind: 'hash', href };
  }

  if (href.startsWith('http://') || href.startsWith('https://')) {
    return { kind: 'external', href };
  }

  if (href.startsWith('/')) {
    return { kind: 'internal', href };
  }

  // Normalize relative curso Markdown links (e.g. ./02-registro-de-movimientos.md or ../fuentes.md)
  const cleanName = href.split('#')[0].replace(/^\.\//, '').replace(/^\.\.\//, '');
  if (cleanName === 'fuentes.md' || cleanName === 'curso/fuentes.md') {
    return { kind: 'internal', href: '/curso#fuentes' };
  }
  if (cleanName === 'glosario.md' || cleanName === 'curso/glosario.md') {
    return { kind: 'internal', href: '/curso#glosario' };
  }
  if (cleanName === 'guiones/README.md' || cleanName === 'curso/guiones/README.md') {
    return { kind: 'internal', href: '/curso#guiones' };
  }
  if (
    cleanName === 'guias-visuales/README.md' ||
    cleanName === 'curso/guias-visuales/README.md'
  ) {
    return { kind: 'internal', href: '/curso#guias-visuales' };
  }
  if (cleanName === 'README.md' || cleanName === 'curso/README.md') {
    return { kind: 'internal', href: '/curso' };
  }

  const moduleMatch = cleanName.match(/(?:modulos\/)?\d{2}-([a-z0-9-]+)\.md$/i);
  if (moduleMatch) {
    return { kind: 'internal', href: `/curso/${moduleMatch[1]}` };
  }

  return { kind: 'internal', href: href.startsWith('/') ? href : `/curso` };
}

function renderInlineTokens(
  tokens: InlineToken[],
  citationHrefBase: string,
  keyPrefix: string,
  disableLinks = false
): React.ReactNode {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'text':
        return <React.Fragment key={key}>{token.value}</React.Fragment>;
      case 'bold':
        return (
          <strong key={key} className="font-semibold" style={{ color: 'var(--foreground)' }}>
            {renderInlineTokens(token.children, citationHrefBase, key, disableLinks)}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic">
            {renderInlineTokens(token.children, citationHrefBase, key, disableLinks)}
          </em>
        );
      case 'code':
        return (
          <code
            key={key}
            className="px-1.5 py-0.5 rounded-md text-[0.875em] font-mono border"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--primary-text)',
            }}
          >
            {token.value}
          </code>
        );
      case 'citation':
        if (disableLinks) {
          return (
            <span
              key={key}
              className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md text-[11px] font-semibold tabular-nums border align-baseline"
              style={{
                backgroundColor: 'var(--primary-muted)',
                borderColor: 'var(--primary-border)',
                color: 'var(--primary-text)',
              }}
            >
              {token.id}
            </span>
          );
        }
        return (
          <a
            key={key}
            href={citationHrefBase}
            className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md text-[11px] font-semibold tabular-nums border align-baseline transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--primary-muted)',
              borderColor: 'var(--primary-border)',
              color: 'var(--primary-text)',
            }}
            title={`Ver fuente ${token.id}`}
          >
            {token.id}
          </a>
        );
      case 'link': {
        if (disableLinks) {
          return (
            <span key={key} className="underline underline-offset-4 font-medium">
              {renderInlineTokens(token.text, citationHrefBase, key, true)}
            </span>
          );
        }
        const resolved = resolveInternalOrExternalHref(token.href);
        if (resolved.kind === 'external') {
          return (
            <a
              key={key}
              href={resolved.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-4 font-medium transition-opacity hover:opacity-80"
              style={{ color: 'var(--primary-text)' }}
            >
              <span>{renderInlineTokens(token.text, citationHrefBase, key, disableLinks)}</span>
              <ExternalLink className="w-3 h-3 shrink-0 inline" strokeWidth={2} />
            </a>
          );
        }
        if (resolved.kind === 'hash') {
          return (
            <a
              key={key}
              href={resolved.href}
              className="underline underline-offset-4 font-medium transition-opacity hover:opacity-80"
              style={{ color: 'var(--primary-text)' }}
            >
              {renderInlineTokens(token.text, citationHrefBase, key, disableLinks)}
            </a>
          );
        }
        return (
          <Link
            key={key}
            href={resolved.href}
            className="underline underline-offset-4 font-medium transition-opacity hover:opacity-80"
            style={{ color: 'var(--primary-text)' }}
          >
            {renderInlineTokens(token.text, citationHrefBase, key, disableLinks)}
          </Link>
        );
      }
      default:
        return null;
    }
  });
}

export function InlineMarkdown({
  text,
  citationHrefBase = '#fuentes-consultadas',
  disableLinks = false,
}: InlineMarkdownProps) {
  const tokens = parseInlineTokens(text);
  return <>{renderInlineTokens(tokens, citationHrefBase, 'inline', disableLinks)}</>;
}

function alignClass(align: TableAlign | undefined): string {
  if (align === 'center') return 'text-center';
  if (align === 'right') return 'text-right';
  return 'text-left';
}

function renderBlock(
  block: MarkdownBlock,
  idx: number,
  citationHrefBase: string
): React.ReactNode {
  const key = `block-${idx}`;

  switch (block.type) {
    case 'heading': {
      const content = renderInlineTokens(block.tokens, citationHrefBase, key);
      if (block.level === 1) {
        return (
          <h1
            key={key}
            id={block.id}
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-2 mb-4 scroll-mt-24"
            style={{ color: 'var(--foreground)' }}
          >
            {content}
          </h1>
        );
      }
      if (block.level === 2) {
        return (
          <h2
            key={key}
            id={block.id}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight mt-10 mb-4 pb-2 border-b scroll-mt-24"
            style={{
              color: 'var(--foreground)',
              borderColor: 'var(--border)',
            }}
          >
            {content}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3
            key={key}
            id={block.id}
            className="font-display text-lg font-semibold tracking-tight mt-7 mb-2.5 scroll-mt-24"
            style={{ color: 'var(--foreground)' }}
          >
            {content}
          </h3>
        );
      }
      return (
        <h4
          key={key}
          id={block.id}
          className="text-base font-semibold mt-5 mb-2 scroll-mt-24"
          style={{ color: 'var(--foreground)' }}
        >
          {content}
        </h4>
      );
    }

    case 'paragraph':
      return (
        <p
          key={key}
          className="text-[15.5px] leading-7 my-4"
          style={{ color: 'var(--foreground)' }}
        >
          {renderInlineTokens(block.tokens, citationHrefBase, key)}
        </p>
      );

    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="my-6 rounded-r-2xl border-l-4 p-4 sm:p-5 flex gap-3"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--primary)',
          }}
        >
          <Info
            className="w-5 h-5 shrink-0 mt-0.5"
            style={{ color: 'var(--primary)' }}
            strokeWidth={1.9}
          />
          <div className="space-y-2 text-[14.5px] leading-6" style={{ color: 'var(--foreground-muted)' }}>
            {block.paragraphs.map((para, pIdx) => (
              <p key={`${key}-p-${pIdx}`}>
                {renderInlineTokens(para, citationHrefBase, `${key}-p-${pIdx}`)}
              </p>
            ))}
          </div>
        </blockquote>
      );

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag
          key={key}
          className={`my-4 pl-5 space-y-2 text-[15.5px] leading-7 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
          style={{ color: 'var(--foreground)' }}
        >
          {block.items.map((item, itemIdx) => (
            <li key={`${key}-li-${itemIdx}`} className="pl-1">
              <span>{renderInlineTokens(item.tokens, citationHrefBase, `${key}-li-${itemIdx}`)}</span>
              {item.children && item.children.items.length > 0 && (
                item.children.ordered ? (
                  <ol
                    className="mt-2 pl-5 space-y-1.5 list-decimal text-[14.5px] leading-6"
                    style={{ color: 'var(--foreground-muted)' }}
                  >
                    {item.children.items.map((subTokens, subIdx) => (
                      <li key={`${key}-li-${itemIdx}-sub-${subIdx}`}>
                        {renderInlineTokens(
                          subTokens,
                          citationHrefBase,
                          `${key}-li-${itemIdx}-sub-${subIdx}`
                        )}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ul
                    className="mt-2 pl-5 space-y-1.5 list-disc text-[14.5px] leading-6"
                    style={{ color: 'var(--foreground-muted)' }}
                  >
                    {item.children.items.map((subTokens, subIdx) => (
                      <li key={`${key}-li-${itemIdx}-sub-${subIdx}`}>
                        {renderInlineTokens(
                          subTokens,
                          citationHrefBase,
                          `${key}-li-${itemIdx}-sub-${subIdx}`
                        )}
                      </li>
                    ))}
                  </ul>
                )
              )}
            </li>
          ))}
        </ListTag>
      );
    }

    case 'table':
      return (
        <div
          key={key}
          className="my-6 overflow-x-auto rounded-2xl border"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr
                className="border-b"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                }}
              >
                {block.headers.map((headerTokens, hIdx) => (
                  <th
                    key={`${key}-th-${hIdx}`}
                    className={`px-4 py-3 font-semibold text-xs uppercase tracking-wide ${alignClass(
                      block.alignments[hIdx]
                    )}`}
                    style={{ color: 'var(--foreground)' }}
                  >
                    {renderInlineTokens(headerTokens, citationHrefBase, `${key}-th-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr
                  key={`${key}-tr-${rIdx}`}
                  className="border-b last:border-b-0 transition-colors"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {row.map((cellTokens, cIdx) => (
                    <td
                      key={`${key}-td-${rIdx}-${cIdx}`}
                      className={`px-4 py-3 align-top leading-relaxed ${alignClass(
                        block.alignments[cIdx]
                      )}`}
                      style={{ color: 'var(--foreground-muted)' }}
                    >
                      {renderInlineTokens(
                        cellTokens,
                        citationHrefBase,
                        `${key}-td-${rIdx}-${cIdx}`
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'code':
      return (
        <div
          key={key}
          className="my-6 rounded-2xl border overflow-hidden"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface-elevated)',
          }}
        >
          {block.language && (
            <div
              className="px-4 py-1.5 text-[11px] font-mono uppercase tracking-wider border-b"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--foreground-subtle)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {block.language}
            </div>
          )}
          <pre
            className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-6 tabular-nums"
            style={{ color: 'var(--foreground)' }}
          >
            <code>{block.code}</code>
          </pre>
        </div>
      );

    case 'hr':
      return (
        <hr
          key={key}
          className="my-8 border-t"
          style={{ borderColor: 'var(--border)' }}
        />
      );

    default:
      return null;
  }
}

export default function MarkdownRenderer({
  markdown,
  skipFirstH1 = false,
  citationHrefBase = '#fuentes-consultadas',
  className = '',
}: MarkdownRendererProps) {
  const blocks = parseMarkdownBlocks(markdown);
  const filteredBlocks =
    skipFirstH1 && blocks.length > 0 && blocks[0].type === 'heading' && blocks[0].level === 1
      ? blocks.slice(1)
      : blocks;

  return (
    <div className={`max-w-none ${className}`}>
      {filteredBlocks.map((block, idx) => renderBlock(block, idx, citationHrefBase))}
    </div>
  );
}

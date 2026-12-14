#!/usr/bin/env node
/**
 * Automated verification suite for HogarIQ Personal & Household Finance Course + Landing Page.
 * Implements SPEC.md §7.2 with zero external npm dependencies (pure Node.js ESM).
 *
 * Usage:
 *   node scripts/verify-course.mjs [flags]
 *
 * Flags:
 *   --static-only    Run checks 1-5 only (structure, links, R1 sources, neutral Spanish, HogarIQ alignment)
 *   --with-runtime   Run checks 1-6 (default mode)
 *   --skip-build     Skip `npm run build --workspace=apps/web` in check 6 (use existing `.next` build)
 *   --port=<number>  Preferred port for `next start` (default: 3099)
 *   --help           Show this help text
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const WEB_DIR = path.join(REPO_ROOT, 'apps', 'web');
const CURSO_DIR = path.join(REPO_ROOT, 'curso');

// ============================================================================
// Canonical Curriculum & Allowlist Constants (SPEC.md §3, §5, §6, §7.1, §7.2)
// ============================================================================

const CANONICAL_MODULES = [
  { order: 1, id: '01', slug: 'diagnostico-y-cuentas', file: '01-diagnostico-y-cuentas.md' },
  { order: 2, id: '02', slug: 'registro-de-movimientos', file: '02-registro-de-movimientos.md' },
  { order: 3, id: '03', slug: 'presupuestos-y-disponible-hoy', file: '03-presupuestos-y-disponible-hoy.md' },
  { order: 4, id: '04', slug: 'fondo-de-emergencia-y-metas', file: '04-fondo-de-emergencia-y-metas.md' },
  { order: 5, id: '05', slug: 'suscripciones-y-calendario', file: '05-suscripciones-y-calendario.md' },
  { order: 6, id: '06', slug: 'gestion-de-deudas', file: '06-gestion-de-deudas.md' },
  { order: 7, id: '07', slug: 'finanzas-familiares-y-educacion-infantil', file: '07-finanzas-familiares-y-educacion-infantil.md' },
  { order: 8, id: '08', slug: 'patrimonio-proyeccion-y-privacidad', file: '08-patrimonio-proyeccion-y-privacidad.md' },
];

const REQUIRED_FRONTMATTER_KEYS = [
  'id',
  'order',
  'slug',
  'title',
  'subtitle',
  'durationMinutes',
  'level',
  'hogariqRoutes',
  'sourceIds',
];

const VALID_SOURCE_IDS = new Set(
  Array.from({ length: 16 }, (_, idx) => `S${idx + 1}`)
);

// Exact verified S1-S16 URL allowlist from SPEC.md §3
const VERIFIED_URL_ALLOWLIST = new Set([
  // S1
  'https://legalinstruments.oecd.org/en/instruments/OECD-LEGAL-0461',
  // S2
  'https://www.oecd.org/en/publications/oecd-infe-2023-international-survey-of-adult-financial-literacy_8ce94e2c-en.html',
  // S3
  'https://www.oecd.org/en/publications/financial-competence-framework-for-children-and-youth-in-the-european-union_bf059471-en.html',
  // S4
  'https://www.worldbank.org/en/topic/financialsector',
  // S5
  'https://www.worldbank.org/en/publication/globalfindex',
  // S6
  'https://www.finanzasparatodos.es/como-elaborar-un-presupuesto',
  // S7
  'https://www.finanzasparatodos.es/c-mo-gestionar-mis-deudas',
  // S8
  'https://www.finanzasparatodos.es/como-cuidar-tu-entorno-personal-y-financiero-familia',
  // S9
  'https://clientebancario.bde.es/pcb/es/',
  'https://clientebancario.bde.es/pcb/es',
  // S10
  'https://www.mymoney.gov/',
  'https://www.mymoney.gov',
  'https://www.mymoney.gov/earn',
  'https://www.mymoney.gov/spend',
  'https://www.mymoney.gov/borrow',
  'https://www.mymoney.gov/protect',
  'https://www.mymoney.gov/mymoney-five-tools',
  // S11
  'https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/',
  'https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund',
  // S12
  'https://www.consumerfinance.gov/archive/blog/how-reduce-your-debt/',
  'https://www.consumerfinance.gov/archive/blog/how-reduce-your-debt',
  // S13
  'https://www.consumerfinance.gov/consumer-tools/money-as-you-grow/',
  'https://www.consumerfinance.gov/consumer-tools/money-as-you-grow',
  // S14
  'https://www.fdic.gov/resources/consumers/money-smart/teach-money-smart/money-smart-for-adults.html',
  // S15
  'https://webappsos.condusef.gob.mx/EducaTuCartera/consejos.html',
  // S16
  'https://www.cmfeduca.cl/educa/621/w3-article-27792.html',
  'https://www.cmfeduca.cl/educa/621/w3-article-52008.html',
]);

// Standard SVG / XML namespaces that may appear in inline JSX/SVG
const IGNORED_TECHNICAL_URLS = new Set([
  'http://www.w3.org/2000/svg',
  'https://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xlink',
]);

// Unicode-safe word boundary helpers (handles Spanish accented chars properly)
const WB_S = '(?<![\\p{L}\\p{N}_])';
const WB_E = '(?![\\p{L}\\p{N}_])';

const BANNED_TERM_RULES = [
  // Single-country acronyms (case-sensitive to prevent false positives like "financiera" or "ira")
  { label: 'SAT', regex: new RegExp(`${WB_S}SAT${WB_E}`, 'u') },
  { label: 'AFIP', regex: new RegExp(`${WB_S}AFIP${WB_E}`, 'u') },
  { label: 'DGII', regex: new RegExp(`${WB_S}DGII${WB_E}`, 'u') },
  { label: 'SII', regex: new RegExp(`${WB_S}SII${WB_E}`, 'u') },
  { label: 'IMSS', regex: new RegExp(`${WB_S}IMSS${WB_E}`, 'u') },
  { label: 'ISSSTE', regex: new RegExp(`${WB_S}ISSSTE${WB_E}`, 'u') },
  { label: 'ITBIS', regex: new RegExp(`${WB_S}ITBIS${WB_E}`, 'u') },
  { label: 'TAE', regex: new RegExp(`${WB_S}TAE${WB_E}`, 'u') },
  { label: 'TIN', regex: new RegExp(`${WB_S}TIN${WB_E}`, 'u') },
  { label: 'CAE', regex: new RegExp(`${WB_S}CAE${WB_E}`, 'u') },
  { label: 'UF', regex: new RegExp(`${WB_S}UF${WB_E}`, 'u') },
  { label: 'AFP', regex: new RegExp(`${WB_S}AFP${WB_E}`, 'u') },
  { label: 'SOFIPOS', regex: new RegExp(`${WB_S}SOFIPOS?${WB_E}`, 'u') },
  { label: 'CETES', regex: new RegExp(`${WB_S}CETES${WB_E}`, 'u') },
  { label: 'IRA', regex: new RegExp(`${WB_S}IRA${WB_E}`, 'u') },
  { label: 'FDIC', regex: new RegExp(`${WB_S}FDIC${WB_E}`, 'u') },
  { label: 'FICO', regex: new RegExp(`${WB_S}FICO${WB_E}`, 'u') },
  { label: 'IBAN', regex: new RegExp(`${WB_S}IBAN${WB_E}`, 'u') },
  { label: 'IRPF', regex: new RegExp(`${WB_S}IRPF${WB_E}`, 'u') },
  { label: 'DICOM', regex: new RegExp(`${WB_S}DICOM${WB_E}`, 'u') },
  { label: 'RNC', regex: new RegExp(`${WB_S}RNC${WB_E}`, 'u') },
  { label: 'NIF', regex: new RegExp(`${WB_S}NIF${WB_E}`, 'u') },

  // Single-country named institutions/products (case-insensitive)
  { label: 'Hacienda', regex: new RegExp(`${WB_S}hacienda${WB_E}`, 'iu') },
  { label: '401(k)/401k', regex: new RegExp(`${WB_S}401\\(?k\\)?${WB_E}`, 'iu') },
  { label: 'Afore', regex: new RegExp(`${WB_S}afores?${WB_E}`, 'iu') },
  { label: 'Euribor', regex: new RegExp(`${WB_S}eur[ií]bor${WB_E}`, 'iu') },
  { label: 'Buró de Crédito', regex: new RegExp(`${WB_S}bur[oó]\\s+de\\s+cr[eé]dito${WB_E}`, 'iu') },

  // Regional idioms (case-insensitive, Unicode word boundaries)
  { label: 'vosotros', regex: new RegExp(`${WB_S}vosotr[oa]s${WB_E}`, 'iu') },
  { label: 'tenéis', regex: new RegExp(`${WB_S}ten[eé]is${WB_E}`, 'iu') },
  { label: 'podéis', regex: new RegExp(`${WB_S}pod[eé]is${WB_E}`, 'iu') },
  { label: 'vos', regex: new RegExp(`${WB_S}vos${WB_E}`, 'iu') },
  { label: 'tenés', regex: new RegExp(`${WB_S}tenés${WB_E}`, 'iu') },
  { label: 'chamba', regex: new RegExp(`${WB_S}chambas?${WB_E}`, 'iu') },
  { label: 'guagua', regex: new RegExp(`${WB_S}guaguas?${WB_E}`, 'iu') },
  { label: 'platita', regex: new RegExp(`${WB_S}platita${WB_E}`, 'iu') },
  { label: 'plata', regex: new RegExp(`${WB_S}plata${WB_E}`, 'iu') },
  { label: 'lana', regex: new RegExp(`${WB_S}lana${WB_E}`, 'iu') },
  { label: 'carro', regex: new RegExp(`${WB_S}carros?${WB_E}`, 'iu') },
  { label: 'coche', regex: new RegExp(`${WB_S}coches?${WB_E}`, 'iu') },
  { label: 'arriendo', regex: new RegExp(`${WB_S}arriendos?${WB_E}`, 'iu') },

  // Uncontextualized local currencies
  { label: 'RD$', regex: new RegExp(`${WB_S}RD\\$`, 'u') },
  { label: 'pesos dominicanos', regex: new RegExp(`${WB_S}pesos?\\s+dominicanos?${WB_E}`, 'iu') },
  { label: 'pesos mexicanos', regex: new RegExp(`${WB_S}pesos?\\s+mexicanos?${WB_E}`, 'iu') },
  { label: 'pesos chilenos', regex: new RegExp(`${WB_S}pesos?\\s+chilenos?${WB_E}`, 'iu') },
  { label: 'soles peruanos', regex: new RegExp(`${WB_S}sol(?:es)?\\s+peruanos?${WB_E}`, 'iu') },
];

// ============================================================================
// Filesystem & Parsing Helpers
// ============================================================================

function relPath(absPath) {
  return path.relative(REPO_ROOT, absPath).replace(/\\/g, '/');
}

function listFilesRecursive(dir, extensions) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full, extensions));
    } else if (
      entry.isFile() &&
      (!extensions || extensions.some((ext) => entry.name.endsWith(ext)))
    ) {
      results.push(full);
    }
  }
  return results.sort();
}

function readUtf8(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function unquoteYamlScalar(raw) {
  const s = raw.trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'");
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    return Number(s);
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  return s;
}

function parseInlineYamlArray(raw) {
  const inner = raw.slice(1, -1).trim();
  if (!inner) return [];
  const items = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quote) {
      if (ch === quote && inner[i - 1] !== '\\') {
        quote = null;
      }
      current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === ',') {
      if (current.trim()) items.push(unquoteYamlScalar(current));
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) items.push(unquoteYamlScalar(current));
  return items;
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { ok: false, error: 'Missing or malformed YAML frontmatter block (`--- ... ---`)' };
  }
  const yamlText = match[1];
  const body = match[2];
  const data = {};
  const lines = yamlText.split(/\r?\n/);

  let currentArrayKey = null;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const listItemMatch = line.match(/^\s*-\s+(.+)$/);
    if (listItemMatch && currentArrayKey) {
      data[currentArrayKey].push(unquoteYamlScalar(listItemMatch[1]));
      continue;
    }

    currentArrayKey = null;
    const kvMatch = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (!kvMatch) {
      return { ok: false, error: `Unparseable frontmatter line ${i + 2}: "${line}"` };
    }
    const key = kvMatch[1];
    const valRaw = kvMatch[2].trim();

    if (valRaw === '') {
      data[key] = [];
      currentArrayKey = key;
    } else if (valRaw.startsWith('[') && valRaw.endsWith(']')) {
      data[key] = parseInlineYamlArray(valRaw);
    } else {
      data[key] = unquoteYamlScalar(valRaw);
    }
  }

  return { ok: true, data, body };
}

function extractH2Section(body, headingText) {
  const lines = body.split(/\r?\n/);
  const target = `## ${headingText}`.toLowerCase();
  let start = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].trim().toLowerCase() === target) {
      start = i + 1;
      break;
    }
  }
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start; i < lines.length; i += 1) {
    if (/^##\s+/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

function stripFencedCodeBlocks(text) {
  return text.replace(/```[\s\S]*?```/g, (block) =>
    block.replace(/[^\r\n]/g, ' ')
  );
}

function stripUrls(text) {
  return text.replace(/https?:\/\/[^\s"'`<>()[\]]+/g, (url) => ' '.repeat(url.length));
}

function cleanMatchedUrl(raw) {
  return raw.replace(/[.,;:!?]+$/, '');
}

function discoverValidWebRoutes() {
  const appDir = path.join(WEB_DIR, 'src', 'app');
  const pageFiles = listFilesRecursive(appDir, ['page.tsx', 'page.ts', 'page.jsx', 'page.js']);
  const routes = new Set(['/']);
  for (const file of pageFiles) {
    const dir = path.dirname(file);
    const rel = path.relative(appDir, dir).replace(/\\/g, '/');
    if (!rel) {
      routes.add('/');
      continue;
    }
    // Strip route groups like (marketing)
    const segments = rel
      .split('/')
      .filter((seg) => !(seg.startsWith('(') && seg.endsWith(')')));
    if (segments.some((seg) => seg.startsWith('['))) {
      continue;
    }
    routes.add('/' + segments.join('/'));
  }
  for (const mod of CANONICAL_MODULES) {
    routes.add(`/curso/${mod.slug}`);
  }
  // Ensure expected core routes are recognized even if check runs before M2/M3 finishes
  routes.add('/curso');
  routes.add('/login');
  routes.add('/privacy');
  routes.add('/dashboard');
  return routes;
}

// ============================================================================
// Check 1: Structure & Frontmatter Checks
// ============================================================================

function runCheck1Structure() {
  const errors = [];
  const parsedModules = [];

  // 1a. Core curriculum files
  for (const requiredFile of [
    path.join(CURSO_DIR, 'README.md'),
    path.join(CURSO_DIR, 'fuentes.md'),
    path.join(CURSO_DIR, 'glosario.md'),
    path.join(CURSO_DIR, 'guiones', 'README.md'),
    path.join(CURSO_DIR, 'guias-visuales', 'README.md'),
  ]) {
    if (!fs.existsSync(requiredFile)) {
      errors.push(`Missing required file: ${relPath(requiredFile)}`);
    } else if (readUtf8(requiredFile).trim().length < 50) {
      errors.push(`Required file is unexpectedly empty/short: ${relPath(requiredFile)}`);
    }
  }

  // Verify fuentes.md documents all S1..S16
  const fuentesPath = path.join(CURSO_DIR, 'fuentes.md');
  if (fs.existsSync(fuentesPath)) {
    const fuentesText = readUtf8(fuentesPath);
    for (const sid of VALID_SOURCE_IDS) {
      const re = new RegExp(`\\b${sid}\\b`);
      if (!re.test(fuentesText)) {
        errors.push(`curso/fuentes.md is missing reference ID ${sid}`);
      }
    }
  }

  // 1b. Module files 01..08
  const modulosDir = path.join(CURSO_DIR, 'modulos');
  if (!fs.existsSync(modulosDir)) {
    errors.push('Missing directory: curso/modulos');
  } else {
    const actualFiles = fs
      .readdirSync(modulosDir)
      .filter((f) => f.endsWith('.md'))
      .sort();
    const expectedFiles = CANONICAL_MODULES.map((m) => m.file);

    for (const expected of CANONICAL_MODULES) {
      const prefix = `${expected.id}-`;
      const matching = actualFiles.filter((f) => f.startsWith(prefix));
      if (matching.length === 0) {
        errors.push(`Missing module file matching curso/modulos/${prefix}*.md (expected ${expected.file})`);
      } else if (matching.length > 1) {
        errors.push(`Multiple module files share prefix ${prefix}: ${matching.join(', ')}`);
      } else if (matching[0] !== expected.file) {
        errors.push(`Module filename mismatch: found curso/modulos/${matching[0]}, expected ${expected.file}`);
      }
    }

    for (const actual of actualFiles) {
      if (!expectedFiles.includes(actual)) {
        errors.push(`Unexpected extra module file in curso/modulos/: ${actual}`);
      }
    }

    const seenIds = new Set();
    const seenOrders = new Set();
    const seenSlugs = new Set();

    for (const expected of CANONICAL_MODULES) {
      const modPath = path.join(modulosDir, expected.file);
      if (!fs.existsSync(modPath)) continue;

      const content = readUtf8(modPath);
      const fm = parseFrontmatter(content);
      if (!fm.ok) {
        errors.push(`${relPath(modPath)}: ${fm.error}`);
        continue;
      }

      const d = fm.data;
      for (const key of REQUIRED_FRONTMATTER_KEYS) {
        if (d[key] === undefined || d[key] === '') {
          errors.push(`${relPath(modPath)}: missing required frontmatter key "${key}"`);
        }
      }

      const idStr = String(d.id ?? '');
      if (seenIds.has(idStr)) {
        errors.push(`${relPath(modPath)}: duplicate frontmatter id "${idStr}"`);
      }
      seenIds.add(idStr);
      if (idStr !== expected.id) {
        errors.push(`${relPath(modPath)}: frontmatter id "${idStr}" does not match expected "${expected.id}"`);
      }

      if (typeof d.order !== 'number' || !Number.isInteger(d.order)) {
        errors.push(`${relPath(modPath)}: frontmatter order must be an integer (got ${JSON.stringify(d.order)})`);
      } else {
        if (seenOrders.has(d.order)) {
          errors.push(`${relPath(modPath)}: duplicate frontmatter order ${d.order}`);
        }
        seenOrders.add(d.order);
        if (d.order !== expected.order) {
          errors.push(`${relPath(modPath)}: frontmatter order ${d.order} does not match expected ${expected.order}`);
        }
      }

      const slugStr = String(d.slug ?? '');
      if (seenSlugs.has(slugStr)) {
        errors.push(`${relPath(modPath)}: duplicate frontmatter slug "${slugStr}"`);
      }
      seenSlugs.add(slugStr);
      if (slugStr !== expected.slug) {
        errors.push(`${relPath(modPath)}: frontmatter slug "${slugStr}" does not match canonical "${expected.slug}"`);
      }

      if (typeof d.durationMinutes !== 'number' || d.durationMinutes <= 0) {
        errors.push(`${relPath(modPath)}: durationMinutes must be a positive number`);
      }

      if (!Array.isArray(d.hogariqRoutes) || d.hogariqRoutes.length === 0) {
        errors.push(`${relPath(modPath)}: hogariqRoutes must be a non-empty array`);
      }

      if (!Array.isArray(d.sourceIds) || d.sourceIds.length === 0) {
        errors.push(`${relPath(modPath)}: sourceIds must be a non-empty array`);
      } else {
        for (const sid of d.sourceIds) {
          if (!VALID_SOURCE_IDS.has(String(sid))) {
            errors.push(`${relPath(modPath)}: invalid sourceId "${sid}" in frontmatter`);
          }
        }
      }

      // Checklist validation: >= 4 `- [ ] ` items under `## Checklist de acción`
      const checklistSec = extractH2Section(fm.body, 'Checklist de acción');
      if (checklistSec === null) {
        errors.push(`${relPath(modPath)}: missing "## Checklist de acción" section`);
      } else {
        const checklistItems = checklistSec
          .split(/\r?\n/)
          .filter((l) => /^\s*-\s+\[\s\]\s+\S/.test(l));
        if (checklistItems.length < 4) {
          errors.push(
            `${relPath(modPath)}: "## Checklist de acción" must have >= 4 "- [ ] " items (found ${checklistItems.length})`
          );
        }
      }

      // Autoevaluación validation: 3 or 4 questions with A)-D), **Respuesta correcta:** [A-D], non-empty **Explicación:**
      const quizSec = extractH2Section(fm.body, 'Autoevaluación');
      if (quizSec === null) {
        errors.push(`${relPath(modPath)}: missing "## Autoevaluación" section`);
      } else {
        const questionBlocks = quizSec
          .split(/\r?\n(?=###\s+)/)
          .filter((blk) => /^###\s+/.test(blk.trim()));

        if (questionBlocks.length < 3 || questionBlocks.length > 4) {
          errors.push(
            `${relPath(modPath)}: "## Autoevaluación" must have 3 or 4 "### ..." questions (found ${questionBlocks.length})`
          );
        }

        questionBlocks.forEach((blk, qIdx) => {
          const qLabel = `Q${qIdx + 1}`;
          for (const opt of ['A', 'B', 'C', 'D']) {
            const optRe = new RegExp(`^\\s*(?:-\\s+)?${opt}\\)\\s+\\S`, 'm');
            if (!optRe.test(blk)) {
              errors.push(`${relPath(modPath)} (${qLabel}): missing option "${opt}) ..."`);
            }
          }
          const ansMatch = blk.match(/\*\*Respuesta correcta:\*\*\s*([A-D])\b/);
          if (!ansMatch) {
            errors.push(
              `${relPath(modPath)} (${qLabel}): missing or invalid "**Respuesta correcta:** [A-D]"`
            );
          }
          const expMatch = blk.match(/\*\*Explicación:\*\*\s*(.+)/);
          if (!expMatch || !expMatch[1].trim()) {
            errors.push(`${relPath(modPath)} (${qLabel}): missing or empty "**Explicación:** ..."`);
          }
        });
      }

      parsedModules.push({ file: modPath, data: d, body: fm.body });
    }
  }

  // 1b-audio. Audio exposition scripts in curso/guiones/ (01..08)
  const guionesDir = path.join(CURSO_DIR, 'guiones');
  if (!fs.existsSync(guionesDir)) {
    errors.push('Missing directory: curso/guiones');
  } else {
    for (const expected of CANONICAL_MODULES) {
      const scriptPath = path.join(guionesDir, expected.file);
      if (!fs.existsSync(scriptPath)) {
        errors.push(`Missing audio script file: ${relPath(scriptPath)}`);
        continue;
      }
      const scriptContent = readUtf8(scriptPath);
      const fm = parseFrontmatter(scriptContent);
      if (!fm.ok) {
        errors.push(`${relPath(scriptPath)}: ${fm.error}`);
        continue;
      }
      const d = fm.data;
      for (const key of [
        'id',
        'order',
        'slug',
        'title',
        'estimatedAudioMinutes',
        'targetPaceWpm',
        'tone',
        'hogariqRoutes',
        'sourceIds',
      ]) {
        if (d[key] === undefined || d[key] === '') {
          errors.push(`${relPath(scriptPath)}: missing required frontmatter key "${key}"`);
        }
      }
      if (String(d.id ?? '') !== expected.id) {
        errors.push(`${relPath(scriptPath)}: frontmatter id "${d.id}" !== expected "${expected.id}"`);
      }
      if (Number(d.order) !== expected.order) {
        errors.push(`${relPath(scriptPath)}: frontmatter order ${d.order} !== expected ${expected.order}`);
      }
      if (String(d.slug ?? '') !== expected.slug) {
        errors.push(`${relPath(scriptPath)}: frontmatter slug "${d.slug}" !== expected "${expected.slug}"`);
      }
      if (typeof d.estimatedAudioMinutes !== 'number' || d.estimatedAudioMinutes <= 0) {
        errors.push(`${relPath(scriptPath)}: estimatedAudioMinutes must be a positive number`);
      }
      const timedHeadings = fm.body.match(/^##\s+\[\d{2}:\d{2}\]\s+\S.+$/gm) ?? [];
      if (timedHeadings.length < 5) {
        errors.push(
          `${relPath(scriptPath)}: must have at least 5 timed "## [MM:SS] ..." segments (found ${timedHeadings.length})`
        );
      }
    }
  }

  // 1b-images. Visual guide editorial images in apps/web/public/images/curso/guias/
  const visualImagesDir = path.join(WEB_DIR, 'public', 'images', 'curso', 'guias');
  if (!fs.existsSync(visualImagesDir)) {
    errors.push(`Missing visual guide images directory: ${relPath(visualImagesDir)}`);
  } else {
    for (const expected of CANONICAL_MODULES) {
      const imgFile = `${expected.id}-${expected.slug}.jpg`;
      const imgPath = path.join(visualImagesDir, imgFile);
      if (!fs.existsSync(imgPath)) {
        errors.push(`Missing visual guide illustration: ${relPath(imgPath)}`);
      } else if (fs.statSync(imgPath).size < 10000) {
        errors.push(`Visual guide illustration is unexpectedly small: ${relPath(imgPath)}`);
      }
    }
  }

  // 1b-bis. Verify LandingContent.tsx COURSE_MODULES metadata matches module frontmatter
  const landingContentPath = path.join(WEB_DIR, 'src', 'components', 'landing', 'LandingContent.tsx');
  if (fs.existsSync(landingContentPath) && parsedModules.length > 0) {
    const landingPreviews = parseLandingCourseModules(readUtf8(landingContentPath));
    if (!landingPreviews) {
      errors.push(`${relPath(landingContentPath)}: unable to parse COURSE_MODULES array`);
    } else {
      if (landingPreviews.length !== parsedModules.length) {
        errors.push(
          `${relPath(landingContentPath)}: COURSE_MODULES length (${landingPreviews.length}) does not match module count (${parsedModules.length})`
        );
      }
      const modBySlug = new Map(parsedModules.map((m) => [String(m.data.slug), m]));
      for (const preview of landingPreviews) {
        const mod = modBySlug.get(preview.slug);
        if (!mod) {
          errors.push(
            `${relPath(landingContentPath)}: COURSE_MODULES entry has unknown slug "${preview.slug}"`
          );
          continue;
        }
        if (String(preview.order) !== String(mod.data.id)) {
          errors.push(
            `${relPath(landingContentPath)}: COURSE_MODULES "${preview.slug}" order "${preview.order}" !== frontmatter id "${mod.data.id}"`
          );
        }
        if (preview.title !== String(mod.data.title)) {
          errors.push(
            `${relPath(landingContentPath)}: COURSE_MODULES "${preview.slug}" title "${preview.title}" !== frontmatter title "${mod.data.title}"`
          );
        }
        if (preview.level !== String(mod.data.level)) {
          errors.push(
            `${relPath(landingContentPath)}: COURSE_MODULES "${preview.slug}" level "${preview.level}" !== frontmatter level "${mod.data.level}"`
          );
        }
        if (preview.durationMinutes !== Number(mod.data.durationMinutes)) {
          errors.push(
            `${relPath(landingContentPath)}: COURSE_MODULES "${preview.slug}" durationMinutes ${preview.durationMinutes} !== frontmatter durationMinutes ${mod.data.durationMinutes}`
          );
        }
      }
    }
  }

  // 1c. Next.js static export & PublicHeader usage checks
  const slugPagePath = path.join(WEB_DIR, 'src', 'app', 'curso', '[slug]', 'page.tsx');
  const cursoIndexPath = path.join(WEB_DIR, 'src', 'app', 'curso', 'page.tsx');
  const landingPagePath = path.join(WEB_DIR, 'src', 'app', 'page.tsx');
  const publicHeaderPath = path.join(WEB_DIR, 'src', 'components', 'curso', 'PublicHeader.tsx');

  if (!fs.existsSync(publicHeaderPath)) {
    errors.push(`Missing PublicHeader component: ${relPath(publicHeaderPath)}`);
  }

  if (!fs.existsSync(slugPagePath)) {
    errors.push(`Missing route file: ${relPath(slugPagePath)}`);
  } else {
    const slugCode = readUtf8(slugPagePath);
    if (!/export\s+const\s+dynamic\s*=\s*['"]force-static['"]/.test(slugCode)) {
      errors.push(`${relPath(slugPagePath)}: must export \`dynamic = 'force-static'\``);
    }
    if (!/export\s+const\s+dynamicParams\s*=\s*false\b/.test(slugCode)) {
      errors.push(`${relPath(slugPagePath)}: must export \`dynamicParams = false\``);
    }
    if (!usesPublicHeader(slugPagePath)) {
      errors.push(`${relPath(slugPagePath)}: must use \`PublicHeader\``);
    }
  }

  if (!fs.existsSync(cursoIndexPath)) {
    errors.push(`Missing route file: ${relPath(cursoIndexPath)}`);
  } else if (!usesPublicHeader(cursoIndexPath)) {
    errors.push(`${relPath(cursoIndexPath)}: must use \`PublicHeader\``);
  }

  if (!fs.existsSync(landingPagePath)) {
    errors.push(`Missing route file: ${relPath(landingPagePath)}`);
  } else if (!usesPublicHeader(landingPagePath)) {
    errors.push(`${relPath(landingPagePath)} (or its Landing component): must use \`PublicHeader\``);
  }

  return {
    name: '1. Structure & Frontmatter',
    ok: errors.length === 0,
    errors,
    meta: { parsedModules },
  };
}

function parseLandingCourseModules(tsxContent) {
  const arrMatch = tsxContent.match(/const\s+COURSE_MODULES[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!arrMatch) return null;
  const arrayBody = arrMatch[1];

  // Split into top-level { ... } object literals while respecting string quotes
  const objects = [];
  let inQuote = null;
  let depth = 0;
  let objStart = -1;
  for (let i = 0; i < arrayBody.length; i += 1) {
    const ch = arrayBody[i];
    if (inQuote) {
      if (ch === inQuote && arrayBody[i - 1] !== '\\') {
        inQuote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inQuote = ch;
    } else if (ch === '{') {
      if (depth === 0) objStart = i;
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0 && objStart !== -1) {
        objects.push(arrayBody.slice(objStart + 1, i));
        objStart = -1;
      }
    }
  }

  const readField = (objText, fieldName) => {
    const strRe = new RegExp(`\\b${fieldName}\\s*:\\s*(['"])((?:\\\\.|(?!\\1)[\\s\\S])*)\\1`);
    const strM = objText.match(strRe);
    if (strM) {
      return strM[2].replace(/\\(['"\\])/g, '$1');
    }
    const numRe = new RegExp(`\\b${fieldName}\\s*:\\s*(\\d+(?:\\.\\d+)?)`);
    const numM = objText.match(numRe);
    if (numM) {
      return Number(numM[1]);
    }
    return undefined;
  };

  return objects.map((objText) => ({
    order: readField(objText, 'order'),
    slug: readField(objText, 'slug'),
    title: readField(objText, 'title'),
    durationMinutes: readField(objText, 'durationMinutes'),
    level: readField(objText, 'level'),
  }));
}

function usesPublicHeader(entryFile) {
  const code = readUtf8(entryFile);
  if (/\bPublicHeader\b/.test(code)) return true;

  // Also resolve imported local components (e.g. LandingContent imported by app/page.tsx)
  const importMatches = code.matchAll(/from\s+['"](@\/[^'"]+|\.\.?\/[^'"]+)['"]/g);
  for (const m of importMatches) {
    const spec = m[1];
    let basePath;
    if (spec.startsWith('@/')) {
      basePath = path.join(WEB_DIR, 'src', spec.slice(2));
    } else {
      basePath = path.resolve(path.dirname(entryFile), spec);
    }
    for (const candidate of [basePath, `${basePath}.tsx`, `${basePath}.ts`, path.join(basePath, 'index.tsx')]) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        if (/\bPublicHeader\b/.test(readUtf8(candidate))) return true;
      }
    }
  }
  return false;
}

// ============================================================================
// Check 2: Link Integrity Checks
// ============================================================================

function runCheck2Links(parsedModules) {
  const errors = [];
  const validRoutes = discoverValidWebRoutes();

  const isValidAppRoute = (rawTarget) => {
    const withoutHash = rawTarget.split('#')[0].split('?')[0];
    if (!withoutHash) return true; // pure #anchor
    const normalized = withoutHash.length > 1 && withoutHash.endsWith('/')
      ? withoutHash.slice(0, -1)
      : withoutHash;
    return validRoutes.has(normalized);
  };

  // 2a. Frontmatter hogariqRoutes
  for (const mod of parsedModules) {
    if (Array.isArray(mod.data.hogariqRoutes)) {
      for (const r of mod.data.hogariqRoutes) {
        if (!isValidAppRoute(String(r))) {
          errors.push(`${relPath(mod.file)}: frontmatter hogariqRoutes contains unknown route "${r}"`);
        }
      }
    }
  }

  // 2b. Relative & route Markdown links in curso/**
  const cursoMdFiles = listFilesRecursive(CURSO_DIR, ['.md']);
  for (const mdFile of cursoMdFiles) {
    const raw = stripFencedCodeBlocks(readUtf8(mdFile));
    const lines = raw.split(/\r?\n/);

    lines.forEach((line, idx) => {
      // Match [text](target) skipping images ![alt](src)
      const linkRe = /(?<!!)\[[^\]]*\]\(([^)]+)\)/g;
      for (const m of line.matchAll(linkRe)) {
        let target = m[1].trim();
        // Remove optional markdown link title: path "title" or path 'title'
        const titleSplit = target.match(/^(\S+)\s+["'][\s\S]*["']$/);
        if (titleSplit) target = titleSplit[1];
        if (target.startsWith('<') && target.endsWith('>')) {
          target = target.slice(1, -1);
        }

        if (
          !target ||
          target.startsWith('#') ||
          /^https?:\/\//i.test(target) ||
          /^mailto:/i.test(target) ||
          /^tel:/i.test(target)
        ) {
          continue;
        }

        if (target.startsWith('/')) {
          if (!isValidAppRoute(target)) {
            errors.push(`${relPath(mdFile)}:${idx + 1}: invalid app route link "${target}"`);
          }
          continue;
        }

        // Relative file link (./..., ../..., or relative path)
        const filePart = decodeURIComponent(target.split('#')[0].split('?')[0]);
        if (!filePart) continue;
        const resolved = path.resolve(path.dirname(mdFile), filePart);
        if (!fs.existsSync(resolved)) {
          errors.push(
            `${relPath(mdFile)}:${idx + 1}: broken relative Markdown link "${target}" (resolved to ${relPath(resolved)})`
          );
        }
      }
    });
  }

  // 2c. Internal <Link href="..."> / href="..." in public & course web files
  const webFilesToCheck = [
    path.join(WEB_DIR, 'src', 'app', 'page.tsx'),
    path.join(WEB_DIR, 'src', 'app', 'login', 'page.tsx'),
    path.join(WEB_DIR, 'src', 'app', 'privacy', 'page.tsx'),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'components', 'landing'), ['.tsx', '.ts']),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'app', 'curso'), ['.tsx', '.ts']),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'components', 'curso'), ['.tsx', '.ts']),
  ].filter((f, i, arr) => fs.existsSync(f) && arr.indexOf(f) === i);

  for (const file of webFilesToCheck) {
    const content = readUtf8(file);
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      // Static string href="..." or href={'...'}
      const staticHrefRe = /\bhref\s*=\s*(?:\{\s*)?(["'])([^"']+)\1(?:\s*\})?/g;
      for (const m of line.matchAll(staticHrefRe)) {
        const href = m[2].trim();
        if (
          !href ||
          href.startsWith('#') ||
          /^https?:\/\//i.test(href) ||
          /^mailto:/i.test(href) ||
          /^tel:/i.test(href)
        ) {
          continue;
        }
        if (href.startsWith('/')) {
          if (!isValidAppRoute(href)) {
            errors.push(`${relPath(file)}:${idx + 1}: invalid internal href "${href}"`);
          }
        } else {
          errors.push(`${relPath(file)}:${idx + 1}: non-root relative href "${href}"`);
        }
      }

      // Template literal href={`/curso/${slug}`}
      const tplHrefRe = /\bhref\s*=\s*\{\s*`([^`]+)`\s*\}/g;
      for (const m of line.matchAll(tplHrefRe)) {
        const tpl = m[1].trim();
        if (!tpl || tpl.startsWith('#') || /^https?:\/\//i.test(tpl)) continue;
        if (!tpl.includes('${')) {
          if (!isValidAppRoute(tpl)) {
            errors.push(`${relPath(file)}:${idx + 1}: invalid internal template href "${tpl}"`);
          }
        } else {
          // Validate known dynamic route prefix
          const prefix = tpl.split('${')[0];
          if (prefix !== '/curso/' && !isValidAppRoute(prefix.replace(/\/$/, '') || '/')) {
            errors.push(`${relPath(file)}:${idx + 1}: unverified dynamic href prefix "${tpl}"`);
          }
        }
      }
    });
  }

  return {
    name: '2. Link Integrity',
    ok: errors.length === 0,
    errors,
  };
}

// ============================================================================
// Check 3: Verifiable Sources (R1) Check
// ============================================================================

function runCheck3Sources() {
  const errors = [];
  let urlCount = 0;

  const filesToScan = [
    ...listFilesRecursive(CURSO_DIR, ['.md']),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'components', 'landing'), ['.tsx', '.ts']),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'app', 'curso'), ['.tsx', '.ts']),
    path.join(WEB_DIR, 'src', 'app', 'page.tsx'),
  ].filter((f, i, arr) => fs.existsSync(f) && arr.indexOf(f) === i);

  for (const file of filesToScan) {
    const lines = readUtf8(file).split(/\r?\n/);
    lines.forEach((line, idx) => {
      const urlRe = /https?:\/\/[^\s"'`<>()[\]]+/g;
      for (const m of line.matchAll(urlRe)) {
        const cleaned = cleanMatchedUrl(m[0]);
        if (IGNORED_TECHNICAL_URLS.has(cleaned)) continue;
        urlCount += 1;
        if (!VERIFIED_URL_ALLOWLIST.has(cleaned)) {
          errors.push(
            `${relPath(file)}:${idx + 1}: unverified external URL "${cleaned}" (not in SPEC.md §3 allowlist)`
          );
        }
      }
    });
  }

  // Also check [S#] citations in modules: valid S1..S16 AND bidirectional match with sourceIds & ## Fuentes consultadas
  for (const modFile of listFilesRecursive(path.join(CURSO_DIR, 'modulos'), ['.md'])) {
    const raw = readUtf8(modFile);
    const fm = parseFrontmatter(raw);
    const lines = raw.split(/\r?\n/);

    lines.forEach((line, idx) => {
      for (const m of line.matchAll(/\[S(\d+)\]/g)) {
        const sid = `S${m[1]}`;
        if (!VALID_SOURCE_IDS.has(sid)) {
          errors.push(`${relPath(modFile)}:${idx + 1}: invalid source citation [${sid}]`);
        }
      }
    });

    if (!fm.ok) continue;

    const fmSet = new Set(
      Array.isArray(fm.data.sourceIds) ? fm.data.sourceIds.map((s) => String(s)) : []
    );

    const bibHeadingMatch = fm.body.match(/^##\s+Fuentes consultadas\s*$/im);
    if (!bibHeadingMatch || bibHeadingMatch.index === undefined) {
      errors.push(`${relPath(modFile)}: missing "## Fuentes consultadas" section`);
      continue;
    }

    const bodyBeforeBib = fm.body.slice(0, bibHeadingMatch.index);
    const bibSection = extractH2Section(fm.body, 'Fuentes consultadas') ?? '';

    const inlineSet = new Set(
      Array.from(bodyBeforeBib.matchAll(/\[S(\d+)\]/g), (m) => `S${m[1]}`)
    );
    const bibSet = new Set(
      Array.from(bibSection.matchAll(/\[S(\d+)\]/g), (m) => `S${m[1]}`)
    );

    for (const sid of inlineSet) {
      if (!fmSet.has(sid)) {
        errors.push(`${relPath(modFile)}: inline citation [${sid}] is missing from frontmatter sourceIds`);
      }
      if (!bibSet.has(sid)) {
        errors.push(`${relPath(modFile)}: inline citation [${sid}] is missing from "## Fuentes consultadas"`);
      }
    }
    for (const sid of fmSet) {
      if (!inlineSet.has(sid)) {
        errors.push(`${relPath(modFile)}: frontmatter sourceId "${sid}" is not cited inline in module prose/quiz`);
      }
      if (!bibSet.has(sid)) {
        errors.push(`${relPath(modFile)}: frontmatter sourceId "${sid}" is missing from "## Fuentes consultadas"`);
      }
    }
    for (const sid of bibSet) {
      if (!fmSet.has(sid)) {
        errors.push(`${relPath(modFile)}: "## Fuentes consultadas" lists [${sid}] which is missing from frontmatter sourceIds`);
      }
      if (!inlineSet.has(sid)) {
        errors.push(`${relPath(modFile)}: "## Fuentes consultadas" lists [${sid}] which is not cited inline in module prose/quiz`);
      }
    }
  }

  return {
    name: '3. Verifiable Sources (R1)',
    ok: errors.length === 0,
    errors,
    meta: { urlCount },
  };
}

// ============================================================================
// Check 4: Neutral Spanish & Currency Neutrality Check
// ============================================================================

function getEditorialFiles() {
  return [
    ...listFilesRecursive(CURSO_DIR, ['.md']),
    path.join(WEB_DIR, 'src', 'app', 'page.tsx'),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'components', 'landing'), ['.tsx', '.ts']),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'app', 'curso'), ['.tsx', '.ts']),
    ...listFilesRecursive(path.join(WEB_DIR, 'src', 'components', 'curso'), ['.tsx', '.ts']),
  ].filter((f, i, arr) => fs.existsSync(f) && arr.indexOf(f) === i);
}

function runCheck4NeutralSpanish() {
  const errors = [];
  const files = getEditorialFiles();

  for (const file of files) {
    const lines = readUtf8(file).split(/\r?\n/);
    lines.forEach((line, idx) => {
      // Strip URLs so e.g. https://www.fdic.gov/... doesn't trigger FDIC
      const sanitized = stripUrls(line);
      for (const rule of BANNED_TERM_RULES) {
        const match = sanitized.match(rule.regex);
        if (match) {
          errors.push(
            `${relPath(file)}:${idx + 1}: banned term/idiom "${rule.label}" matched "${match[0]}" in: ${line.trim().slice(0, 120)}`
          );
        }
      }
    });
  }

  return {
    name: '4. Neutral Spanish & Currency Neutrality',
    ok: errors.length === 0,
    errors,
  };
}

// ============================================================================
// Check 5: HogarIQ Feature Alignment Check
// ============================================================================

function getContextWindow(lines, lineIdx, isMarkdown) {
  if (isMarkdown) {
    // Expand to enclosing paragraph (separated by blank lines)
    let start = lineIdx;
    while (start > 0 && lines[start - 1].trim() !== '') start -= 1;
    let end = lineIdx;
    while (end < lines.length - 1 && lines[end + 1].trim() !== '') end += 1;
    return lines.slice(start, end + 1).join('\n');
  }
  // For TSX/TS, use a ±5 line window to cover multi-line JSX cards/paragraphs
  const start = Math.max(0, lineIdx - 5);
  const end = Math.min(lines.length - 1, lineIdx + 5);
  return lines.slice(start, end + 1).join('\n');
}

function runCheck5FeatureAlignment() {
  const errors = [];
  const files = getEditorialFiles();

  const plannedLabelRe = /\[Planificado\s*\/\s*En desarrollo\]/i;
  const unimplementedFeatures = [
    { label: 'Ollama', regex: new RegExp(`${WB_S}ollama${WB_E}`, 'iu') },
    { label: 'pgvector', regex: new RegExp(`${WB_S}pgvector${WB_E}`, 'iu') },
    { label: 'WatermelonDB', regex: new RegExp(`${WB_S}watermelondb${WB_E}`, 'iu') },
    { label: 'biometría', regex: new RegExp(`${WB_S}biometr[ií]a${WB_E}`, 'iu') },
    { label: 'RAG', regex: new RegExp(`${WB_S}RAG${WB_E}`, 'u') },
  ];

  for (const file of files) {
    const isMd = file.endsWith('.md');
    const lines = readUtf8(file).split(/\r?\n/);

    lines.forEach((line, idx) => {
      if (!isMd && /^\s*import\s+/.test(line)) return;

      // 5a. Obsolete label "Disponible Seguro"
      if (/disponible\s+seguro/iu.test(line)) {
        errors.push(
          `${relPath(file)}:${idx + 1}: obsolete label "Disponible Seguro" (must be "Disponible Hoy" / "Disponible Libre de Culpa")`
        );
      }

      // 5b. Unimplemented features require [Planificado / En desarrollo] nearby
      for (const feat of unimplementedFeatures) {
        if (feat.regex.test(line)) {
          const ctx = getContextWindow(lines, idx, isMd);
          if (!plannedLabelRe.test(ctx)) {
            errors.push(
              `${relPath(file)}:${idx + 1}: unimplemented feature "${feat.label}" mentioned without nearby "[Planificado / En desarrollo]"`
            );
          }
        }
      }

      // 5c. Promising CAD in web UI
      if (new RegExp(`${WB_S}CAD${WB_E}`, 'u').test(line)) {
        const ctx = getContextWindow(lines, idx, isMd);
        const hasBackendDisclaimer =
          /(solo\s+(?:existe\s+)?en\s+(?:el\s+)?backend|no\s+(?:está\s+)?disponible\s+en\s+(?:la\s+)?(?:interfaz\s+)?web|omitid|excluid|sin\s+incluir\s+CAD|excepto\s+CAD)/iu.test(
            ctx
          );
        if (!hasBackendDisclaimer) {
          errors.push(
            `${relPath(file)}:${idx + 1}: mentions "CAD" without clarifying it is omitted from web UI selectors`
          );
        }
      }
      if (/12\s+(?:monedas|divisas)\s+(?:en\s+(?:la\s+)?(?:interfaz\s+)?web|seleccionables)/iu.test(line)) {
        errors.push(
          `${relPath(file)}:${idx + 1}: claims 12 selectable web currencies (web UI exposes 11 currencies; CAD is backend-only)`
        );
      }

      // 5d. Claiming Telegram or missions/matching persistence in PostgreSQL
      if (/(?:\btelegram\b|\bmisiones\b|\bmatching\b)/iu.test(line)) {
        const ctx = getContextWindow(lines, idx, isMd);
        const claimsDbPersistence =
          /(?:postgresql|postgres|base\s+de\s+datos|persistid[oa]s?\s+en\s+bd)/iu.test(ctx);
        const hasMemoryCaveat =
          /(?:no\s+(?:se\s+)?persist|no\s+est[aá]n\s+persistid|en\s+memoria|no\s+se\s+guarda|no\s+se\s+almacena|reinicio)/iu.test(
            ctx
          );
        if (claimsDbPersistence && !hasMemoryCaveat) {
          errors.push(
            `${relPath(file)}:${idx + 1}: claims PostgreSQL/DB persistence for in-memory Telegram links or family missions/matching`
          );
        }
      }

      // 5e. What-If simulator must not be placed exclusively in /dashboard/reports
      if (/(?:what-if|simulador\s+de\s+escenarios)/iu.test(line)) {
        const ctx = getContextWindow(lines, idx, isMd);
        if (
          ctx.includes('/dashboard/reports') &&
          !/\/dashboard(?![/\w-])/.test(ctx)
        ) {
          errors.push(
            `${relPath(file)}:${idx + 1}: Simulador "What-If" attributed to /dashboard/reports instead of /dashboard`
          );
        }
      }
    });
  }

  return {
    name: '5. HogarIQ Feature Alignment',
    ok: errors.length === 0,
    errors,
  };
}

// ============================================================================
// Check 6: Build & Runtime Render Verification Mode
// ============================================================================

async function getAvailablePort(preferredPort) {
  const tryPort = (port) =>
    new Promise((resolve) => {
      const server = net.createServer();
      server.unref();
      server.on('error', () => resolve(null));
      server.listen({ port, host: '127.0.0.1' }, () => {
        const { port: bound } = server.address();
        server.close(() => resolve(bound));
      });
    });

  const preferred = await tryPort(preferredPort);
  if (preferred !== null) return preferred;
  const ephemeral = await tryPort(0);
  if (ephemeral === null) throw new Error('Unable to acquire a free TCP port');
  return ephemeral;
}

function httpGet(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout: 10000 }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        resolve({ status: res.statusCode ?? 0, headers: res.headers, body });
      });
    });
    req.on('timeout', () => {
      req.destroy(new Error(`HTTP timeout fetching ${url}`));
    });
    req.on('error', reject);
  });
}

async function waitForServer(baseUrl, child, getLogs, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (child.exitCode !== null) {
      throw new Error(
        `Next.js server exited prematurely with code ${child.exitCode}.\nLogs:\n${getLogs()}`
      );
    }
    try {
      const res = await httpGet(`${baseUrl}/`);
      if (res.status > 0) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting ${timeoutMs}ms for Next.js server at ${baseUrl}.\nLogs:\n${getLogs()}`);
}

async function stopServer(child) {
  if (!child || child.exitCode !== null) return;
  try {
    child.kill('SIGTERM');
  } catch {
    // ignore
  }
  const exited = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 3000);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve(true);
    });
  });
  if (!exited && child.pid) {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
        stdio: 'ignore',
      });
    } else {
      try {
        child.kill('SIGKILL');
      } catch {
        // ignore
      }
    }
  }
}

async function loadPlaywrightIfAvailable() {
  const candidates = ['playwright', 'playwright-core'];
  const requireFromRepo = createRequire(path.join(REPO_ROOT, 'package.json'));
  const requireFromWeb = createRequire(path.join(WEB_DIR, 'package.json'));

  for (const pkg of candidates) {
    for (const resolver of [requireFromWeb, requireFromRepo]) {
      try {
        const resolved = resolver.resolve(pkg);
        const mod = await import(pathToFileURL(resolved).href);
        return mod.default ?? mod;
      } catch {
        // not installed here
      }
    }
  }
  return null;
}

async function runBrowserChecks(baseUrl, errors) {
  const pw = await loadPlaywrightIfAvailable();
  if (!pw || !pw.chromium) {
    return {
      ran: false,
      reason: 'Playwright / Chromium package not installed in environment (HTTP + DOM checks enforced)',
    };
  }

  let browser = null;
  try {
    try {
      browser = await pw.chromium.launch({ headless: true });
    } catch (launchErr) {
      // Try installed system Chrome/Edge via executablePath if bundled browser binary missing
      const systemPaths =
        process.platform === 'win32'
          ? [
              'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
              'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
              'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            ]
          : ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'];

      const foundExe = systemPaths.find((p) => fs.existsSync(p));
      if (!foundExe) {
        return {
          ran: false,
          reason: `Chromium browser binary not installed (${launchErr.message.split('\n')[0]}). HTTP + DOM checks enforced.`,
        };
      }
      browser = await pw.chromium.launch({ headless: true, executablePath: foundExe });
    }

    const consoleErrors = [];
    const pageErrors = [];
    const hydrationWarnings = [];

    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      const text = msg.text();
      if (msg.type() === 'error') {
        consoleErrors.push(text);
      }
      if (/hydrat/i.test(text) && /(mismatch|did not match|warning|error)/i.test(text)) {
        hydrationWarnings.push(text);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Verify /, /curso, /curso/diagnostico-y-cuentas in warm-espresso and warm-ivory
    for (const theme of ['warm-espresso', 'warm-ivory']) {
      await page.addInitScript((t) => {
        localStorage.setItem('hogariq_theme', t);
      }, theme);

      for (const route of ['/', '/curso', '/curso/diagnostico-y-cuentas']) {
        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
        const check = await page.evaluate((expectedTheme) => {
          const dt = document.documentElement.getAttribute('data-theme');
          const bodyText = (document.body.innerText || '').trim();
          const h1 = document.querySelector('h1');
          const h1Visible = Boolean(h1 && h1.getBoundingClientRect().height > 0);
          const bg = getComputedStyle(document.body).backgroundColor;
          const fg = getComputedStyle(document.body).color;
          return { dt, bodyLen: bodyText.length, h1Visible, bg, fg, expectedTheme };
        }, theme);

        if (check.dt !== theme) {
          errors.push(`Browser (${route}): expected data-theme="${theme}", got "${check.dt}"`);
        }
        if (check.bodyLen < 100 || !check.h1Visible) {
          errors.push(`Browser (${route}, ${theme}): empty body or invisible H1`);
        }
        if (check.bg === check.fg) {
          errors.push(`Browser (${route}, ${theme}): unreadable rendering (background === color: ${check.bg})`);
        }
      }
    }

    // 1b. Verify unified /curso campus tabs (#ruta, #guias-visuales, #glosario) and /curso/diagnostico-y-cuentas workspace tabs
    for (const route of ['/curso', '/curso/diagnostico-y-cuentas']) {
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      if (route === '/curso/diagnostico-y-cuentas') {
        const audioTab = page.getByRole('tab', { name: /Audio y Presentaci[oó]n/i });
        if ((await audioTab.count()) > 0) {
          await audioTab.click();
        }
        const audioSection = page.locator('#guion-de-audio');
        if ((await audioSection.count()) === 0) {
          errors.push('Browser (/curso/diagnostico-y-cuentas): missing #guion-de-audio audio script player section');
        } else {
          const presentationBtn = audioSection.getByRole('button', { name: /Modo Presentaci[oó]n/i });
          if ((await presentationBtn.count()) === 0) {
            errors.push('Browser (/curso/diagnostico-y-cuentas): missing Modo Presentación toggle button');
          } else {
            await presentationBtn.click();
            const stage = page.locator('#modo-presentacion');
            if ((await stage.count()) === 0) {
              errors.push('Browser (/curso/diagnostico-y-cuentas): #modo-presentacion did not open after clicking toggle');
            }
          }
          const toggleBtn = audioSection.getByRole('button', { name: /Ver guion completo/i });
          if ((await toggleBtn.count()) > 0) {
            await toggleBtn.click();
          }
        }

        const visualTab = page.getByRole('tab', { name: /Gu[ií]a Visual/i });
        if ((await visualTab.count()) > 0) {
          await visualTab.click();
        }
        const visualGuide = page.locator('#guia-visual svg[role="img"]');
        if ((await visualGuide.count()) === 0) {
          errors.push('Browser (/curso/diagnostico-y-cuentas): missing #guia-visual SVG infographic');
        }
        const visualImgOk = await page.evaluate(() => {
          const img = document.querySelector('#guia-visual img');
          return Boolean(img && img.complete && img.naturalWidth > 0);
        });
        if (!visualImgOk) {
          errors.push('Browser (/curso/diagnostico-y-cuentas): #guia-visual editorial illustration image failed to load');
        }

        const allTab = page.getByRole('tab', { name: /Ver todo/i });
        if ((await allTab.count()) > 0) {
          await allTab.click();
        }
      }
      if (route === '/curso') {
        const visualsTab = page.getByRole('tab', { name: /Galer[ií]a Visual/i });
        if ((await visualsTab.count()) > 0) {
          await visualsTab.click();
        }
        const galleryCheck = await page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll('#guias-visuales img'));
          return {
            count: imgs.length,
            broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).length,
          };
        });
        if (galleryCheck.count < 8) {
          errors.push(`Browser (/curso): expected 8 visual guide images in #guias-visuales, found ${galleryCheck.count}`);
        }
        if (galleryCheck.broken > 0) {
          errors.push(`Browser (/curso): ${galleryCheck.broken} visual guide image(s) failed to load in #guias-visuales`);
        }

        const libraryTab = page.getByRole('tab', { name: /Biblioteca de Referencia/i });
        if ((await libraryTab.count()) > 0) {
          await libraryTab.click();
        }
      }
      const mdCheck = await page.evaluate(() => {
        const bodyText = document.body.innerText || '';
        const glosarioEl = document.querySelector('#glosario');
        const glosarioText = glosarioEl ? (glosarioEl.innerText || '') : '';
        const hasBoldTokens = /\*\*/.test(bodyText);
        const hasHeadingTokens = /^\s*#{1,6}\s+\S/m.test(bodyText);
        const glosarioHasTokens = /\*\*|^\s*#{1,6}\s+\S/m.test(glosarioText);
        return {
          hasBoldTokens,
          hasHeadingTokens,
          glosarioExists: Boolean(glosarioEl),
          glosarioHasTokens,
        };
      });
      if (mdCheck.hasBoldTokens || mdCheck.hasHeadingTokens || mdCheck.glosarioHasTokens) {
        errors.push(
          `Browser (${route}): unrendered Markdown syntax found in visible text (bold=${mdCheck.hasBoldTokens}, heading=${mdCheck.hasHeadingTokens}, glosario=${mdCheck.glosarioHasTokens})`
        );
      }
    }

    // 2. Verify interactive checklist + quiz state persistence in localStorage
    await page.goto(`${baseUrl}/curso/diagnostico-y-cuentas`, { waitUntil: 'networkidle' });
    const practiceTab = page.getByRole('tab', { name: /Pr[aá]ctica y Quiz/i });
    if ((await practiceTab.count()) > 0) {
      await practiceTab.click();
    }
    const firstCheckbox = page.locator('[role="checkbox"], input[type="checkbox"]').first();
    if ((await firstCheckbox.count()) === 0) {
      errors.push('Browser (/curso/diagnostico-y-cuentas): no interactive checklist checkbox found');
    } else {
      await firstCheckbox.click();
    }

    const firstQuizBtn = page.locator('#autoevaluacion [role="radio"]').first();
    if ((await firstQuizBtn.count()) === 0) {
      errors.push('Browser (/curso/diagnostico-y-cuentas): no interactive quiz radio option found under #autoevaluacion');
    } else {
      await firstQuizBtn.click();
    }

    const storedRaw = await page.evaluate(() =>
      localStorage.getItem('hogariq_course_progress')
    );
    if (!storedRaw) {
      errors.push(
        'Browser (/curso/diagnostico-y-cuentas): localStorage "hogariq_course_progress" was not updated after checklist/quiz interaction'
      );
    } else {
      try {
        const parsed = JSON.parse(storedRaw);
        const modProg = parsed?.['diagnostico-y-cuentas'] ?? {};
        const checkedCount = Array.isArray(modProg.completedChecklistIds)
          ? modProg.completedChecklistIds.length
          : 0;
        const quizAnsweredCount =
          modProg.quizAnswers && typeof modProg.quizAnswers === 'object'
            ? Object.keys(modProg.quizAnswers).length
            : 0;
        if (checkedCount < 1) {
          errors.push(
            'Browser (/curso/diagnostico-y-cuentas): checklist click did not persist completedChecklistIds in hogariq_course_progress'
          );
        }
        if (quizAnsweredCount < 1) {
          errors.push(
            'Browser (/curso/diagnostico-y-cuentas): quiz option click did not persist quizAnswers in hogariq_course_progress'
          );
        }
      } catch {
        errors.push(
          'Browser (/curso/diagnostico-y-cuentas): localStorage "hogariq_course_progress" is not valid JSON'
        );
      }
    }

    if (consoleErrors.length > 0) {
      errors.push(`Browser console.error (${consoleErrors.length}): ${consoleErrors.slice(0, 3).join(' | ')}`);
    }
    if (pageErrors.length > 0) {
      errors.push(`Browser pageerror (${pageErrors.length}): ${pageErrors.slice(0, 3).join(' | ')}`);
    }
    if (hydrationWarnings.length > 0) {
      errors.push(`Browser hydration warnings (${hydrationWarnings.length}): ${hydrationWarnings.slice(0, 3).join(' | ')}`);
    }

    return { ran: true, reason: 'Headless Chromium checks passed on /, /curso, /curso/diagnostico-y-cuentas' };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

async function runCheck6Runtime({ skipBuild, preferredPort }) {
  const errors = [];
  let browserStatus = null;

  // 6a. Production build
  if (!skipBuild) {
    console.log('Running `npm run build --workspace=apps/web`...');
    const buildRes = spawnSync('npm', ['run', 'build', '--workspace=apps/web'], {
      cwd: REPO_ROOT,
      shell: process.platform === 'win32',
      encoding: 'utf8',
      stdio: 'pipe',
    });
    if (buildRes.status !== 0) {
      const combined = `${buildRes.stdout ?? ''}\n${buildRes.stderr ?? ''}`.trim();
      const tail = combined.split(/\r?\n/).slice(-30).join('\n');
      errors.push(`\`npm run build --workspace=apps/web\` failed with exit code ${buildRes.status}:\n${tail}`);
      return { name: '6. Build & Runtime Render', ok: false, errors, meta: { browserStatus } };
    }
  }

  // 6b. Start Next.js production server on free port
  const port = await getAvailablePort(preferredPort);
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBinCandidates = [
    path.join(WEB_DIR, 'node_modules', 'next', 'dist', 'bin', 'next'),
    path.join(REPO_ROOT, 'node_modules', 'next', 'dist', 'bin', 'next'),
  ];
  const nextBin = nextBinCandidates.find((p) => fs.existsSync(p));

  let serverLogs = '';
  const child = nextBin
    ? spawn(process.execPath, [nextBin, 'start', '-p', String(port), '-H', '127.0.0.1'], {
        cwd: WEB_DIR,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    : spawn('npm', ['run', 'start', '--workspace=apps/web', '--', '-p', String(port)], {
        cwd: REPO_ROOT,
        shell: process.platform === 'win32',
        stdio: ['ignore', 'pipe', 'pipe'],
      });

  child.stdout?.on('data', (d) => {
    serverLogs += d.toString();
  });
  child.stderr?.on('data', (d) => {
    serverLogs += d.toString();
  });

  try {
    await waitForServer(baseUrl, child, () => serverLogs);

    const routesToVerify = [
      { path: '/', expectedStatus: 200, expectedPattern: /HogarIQ/i, expectedHeading: /<h1[\s>]/i },
      { path: '/curso', expectedStatus: 200, expectedPattern: /diagnostico-y-cuentas/i, expectedHeading: /<h1[\s>]/i },
      ...CANONICAL_MODULES.map((m) => ({
        path: `/curso/${m.slug}`,
        expectedStatus: 200,
        expectedPattern: /Checklist|Autoevaluaci[oó]n/i,
        expectedHeading: /<h1[\s>]/i,
      })),
      { path: '/login', expectedStatus: 200, expectedPattern: /HogarIQ/i },
      { path: '/privacy', expectedStatus: 200, expectedPattern: /Privacidad/i },
      { path: '/curso/slug-inexistente', expectedStatus: 404 },
    ];

    for (const check of routesToVerify) {
      const res = await httpGet(`${baseUrl}${check.path}`);
      if (res.status !== check.expectedStatus) {
        errors.push(`HTTP ${check.path}: expected status ${check.expectedStatus}, got ${res.status}`);
        continue;
      }
      if (check.expectedStatus === 200) {
        if (!res.body || res.body.trim().length < 200) {
          errors.push(`HTTP ${check.path}: returned empty or truncated HTML`);
          continue;
        }
        if (check.expectedHeading && !check.expectedHeading.test(res.body)) {
          errors.push(`HTTP ${check.path}: missing expected <h1> element in HTML`);
        }
        if (check.expectedPattern && !check.expectedPattern.test(res.body)) {
          errors.push(`HTTP ${check.path}: missing expected content matching ${check.expectedPattern}`);
        }
        if (/Application error:\s*a (?:client|server)-side exception/i.test(res.body)) {
          errors.push(`HTTP ${check.path}: Next.js runtime error boundary rendered`);
        }
      }
    }

    // 6c. Headless browser verification if Playwright/Chromium is available
    browserStatus = await runBrowserChecks(baseUrl, errors);
  } finally {
    await stopServer(child);
  }

  return {
    name: '6. Build & Runtime Render',
    ok: errors.length === 0,
    errors,
    meta: { port, browserStatus },
  };
}

// ============================================================================
// CLI Entrypoint
// ============================================================================

function parseCliArgs(argv) {
  const opts = {
    staticOnly: false,
    skipBuild: false,
    preferredPort: 3099,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--static-only') opts.staticOnly = true;
    else if (arg === '--with-runtime') opts.staticOnly = false;
    else if (arg === '--skip-build') opts.skipBuild = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('--port=')) {
      opts.preferredPort = Number(arg.split('=')[1]) || 3099;
    } else if (arg === '--port' && argv[i + 1]) {
      opts.preferredPort = Number(argv[i + 1]) || 3099;
      i += 1;
    } else {
      throw new Error(`Unknown CLI flag: ${arg}`);
    }
  }
  return opts;
}

async function main() {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }

  if (opts.help) {
    console.log(
      [
        'HogarIQ Course & Landing Verification Suite (scripts/verify-course.mjs)',
        '',
        'Flags:',
        '  --static-only    Run checks 1-5 only',
        '  --with-runtime   Run checks 1-6 (default)',
        '  --skip-build     Skip Next.js build step in check 6',
        '  --port=<port>    Preferred port for `next start` (default: 3099)',
        '  --help           Show help',
      ].join('\n')
    );
    process.exit(0);
  }

  console.log('=== HogarIQ Course & Landing Verification Suite ===');
  console.log(`Mode: ${opts.staticOnly ? 'static-only (Checks 1-5)' : 'full (Checks 1-6)'}\n`);

  const results = [];

  const c1 = runCheck1Structure();
  results.push(c1);

  const c2 = runCheck2Links(c1.meta.parsedModules);
  results.push(c2);

  const c3 = runCheck3Sources();
  results.push(c3);

  const c4 = runCheck4NeutralSpanish();
  results.push(c4);

  const c5 = runCheck5FeatureAlignment();
  results.push(c5);

  if (!opts.staticOnly) {
    const c6 = await runCheck6Runtime({
      skipBuild: opts.skipBuild,
      preferredPort: opts.preferredPort,
    });
    results.push(c6);
  }

  console.log('\n--- Verification Summary ---');
  let totalErrors = 0;
  for (const r of results) {
    const badge = r.ok ? '[PASS]' : '[FAIL]';
    console.log(`${badge} ${r.name}`);
    if (r.meta?.urlCount !== undefined) {
      console.log(`       Verified external URLs checked: ${r.meta.urlCount}`);
    }
    if (r.meta?.browserStatus) {
      const b = r.meta.browserStatus;
      console.log(`       [${b.ran ? 'PASS' : 'SKIP'}] ${b.reason}`);
    }
    if (!r.ok) {
      totalErrors += r.errors.length;
      for (const e of r.errors) {
        console.error(`       - ${e}`);
      }
    }
  }

  if (opts.staticOnly) {
    console.log('[SKIP] 6. Build & Runtime Render (--static-only mode)');
  }

  console.log('');
  if (totalErrors > 0) {
    console.error(`Verification FAILED with ${totalErrors} error(s).`);
    process.exit(1);
  }
  console.log('Verification PASSED.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Fatal verification error:', err);
  process.exit(1);
});

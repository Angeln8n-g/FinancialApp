import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './markdown';

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface QuizOption {
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface QuizQuestion {
  id: string;
  number: number;
  question: string;
  options: QuizOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface AudioScriptSegment {
  id: string;
  timecode: string;
  title: string;
  voiceDirection?: string;
  visualCue?: string;
  paragraphs: string[];
  spokenText: string;
}

export interface CourseAudioScript {
  id: string;
  order: number;
  slug: string;
  title: string;
  estimatedAudioMinutes: number;
  targetPaceWpm: number;
  tone: string;
  wordCount: number;
  segments: AudioScriptSegment[];
  rawMarkdown: string;
}

export interface CourseModule {
  id: string;
  order: number;
  slug: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  level: string;
  hogariqRoutes: string[];
  sourceIds: string[];
  objectives: string[];
  contentMarkdown: string;
  checklist: ChecklistItem[];
  quiz: QuizQuestion[];
  audioScript: CourseAudioScript | null;
}

export type CourseModuleSummary = Omit<CourseModule, 'contentMarkdown' | 'audioScript'> & {
  audioDurationMinutes: number | null;
  audioSegmentCount: number;
};

export interface CourseReferenceDoc {
  slug: 'readme' | 'fuentes' | 'glosario' | 'guiones' | 'guias-visuales';
  title: string;
  contentMarkdown: string;
}

export interface CourseReferences {
  readme: CourseReferenceDoc | null;
  fuentes: CourseReferenceDoc | null;
  glosario: CourseReferenceDoc | null;
  guionesGuia: CourseReferenceDoc | null;
  guiasVisuales: CourseReferenceDoc | null;
}

export function resolveCursoDir(): string {
  const candidates = [
    path.resolve(process.cwd(), 'curso'),
    path.resolve(process.cwd(), '../../curso'),
    path.resolve(process.cwd(), '../../../curso'),
  ];

  for (const candidate of candidates) {
    if (
      fs.existsSync(/*turbopackIgnore: true*/ candidate) &&
      fs.statSync(/*turbopackIgnore: true*/ candidate).isDirectory()
    ) {
      return candidate;
    }
  }

  throw new Error(
    `No se encontró el directorio del curso ("curso/"). Rutas evaluadas: ${candidates.join(', ')}`
  );
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item).trim()).filter(Boolean);
}

function extractObjectives(markdown: string): string[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let inObjectives = false;
  const objectives: string[] = [];

  for (const line of lines) {
    if (/^##\s+Objetivos de aprendizaje\b/i.test(line)) {
      inObjectives = true;
      continue;
    }
    if (inObjectives && /^##\s+/.test(line)) {
      break;
    }
    if (inObjectives) {
      const match = line.match(/^\s*[-*]\s+(.+)$/);
      if (match) {
        objectives.push(match[1].trim());
      }
    }
  }

  return objectives;
}

function parseChecklistSection(sectionLines: string[], moduleId: string): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  let index = 1;

  for (const line of sectionLines) {
    const match = line.match(/^\s*[-*]\s+\[[ xX]?\]\s+(.+)$/);
    if (match) {
      items.push({
        id: `${moduleId}-step-${index}`,
        text: match[1].trim(),
      });
      index += 1;
    }
  }

  return items;
}

function parseQuizSection(sectionLines: string[], moduleId: string): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  let current: {
    number: number;
    question: string;
    options: QuizOption[];
    correctAnswer?: 'A' | 'B' | 'C' | 'D';
    explanationLines: string[];
    capturingExplanation: boolean;
  } | null = null;

  const flushCurrent = () => {
    if (!current) return;
    if (current.question && current.options.length >= 2 && current.correctAnswer) {
      questions.push({
        id: `${moduleId}-q-${current.number}`,
        number: current.number,
        question: current.question,
        options: current.options,
        correctAnswer: current.correctAnswer,
        explanation: current.explanationLines.join(' ').trim(),
      });
    }
    current = null;
  };

  for (const rawLine of sectionLines) {
    const line = rawLine.trim();

    const questionMatch = line.match(/^###\s+Pregunta\s+(\d+)\s*:?\s*(.+)$/i);
    if (questionMatch) {
      flushCurrent();
      current = {
        number: Number(questionMatch[1]),
        question: questionMatch[2].trim(),
        options: [],
        explanationLines: [],
        capturingExplanation: false,
      };
      continue;
    }

    if (!current) continue;

    const optionMatch = line.match(/^(?:[-*]\s+)?([A-D])\)\s+(.+)$/);
    if (optionMatch) {
      current.capturingExplanation = false;
      current.options.push({
        letter: optionMatch[1] as 'A' | 'B' | 'C' | 'D',
        text: optionMatch[2].trim(),
      });
      continue;
    }

    const answerMatch = line.match(/^\*\*Respuesta correcta:?\*\*:?\s*([A-D])\b/i);
    if (answerMatch) {
      current.capturingExplanation = false;
      current.correctAnswer = answerMatch[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
      continue;
    }

    const explanationMatch = line.match(/^\*\*Explicaci[oó]n:?\*\*:?\s*(.*)$/i);
    if (explanationMatch) {
      current.capturingExplanation = true;
      if (explanationMatch[1].trim()) {
        current.explanationLines.push(explanationMatch[1].trim());
      }
      continue;
    }

    if (current.capturingExplanation) {
      if (!line) {
        current.capturingExplanation = false;
      } else {
        current.explanationLines.push(line);
      }
    }
  }

  flushCurrent();
  return questions;
}

function splitSectionsAndStripInteractive(
  markdown: string,
  moduleId: string
): {
  proseMarkdown: string;
  checklist: ChecklistItem[];
  quiz: QuizQuestion[];
} {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const proseLines: string[] = [];
  const checklistLines: string[] = [];
  const quizLines: string[] = [];

  let mode: 'prose' | 'checklist' | 'quiz' = 'prose';
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
    }

    if (!inCodeBlock && /^##\s+/.test(line)) {
      if (/^##\s+Checklist de acci[oó]n\b/i.test(line)) {
        mode = 'checklist';
        continue;
      }
      if (/^##\s+Autoevaluaci[oó]n\b/i.test(line)) {
        mode = 'quiz';
        continue;
      }
      mode = 'prose';
    }

    if (mode === 'checklist') {
      checklistLines.push(line);
    } else if (mode === 'quiz') {
      quizLines.push(line);
    } else {
      proseLines.push(line);
    }
  }

  const proseMarkdown = proseLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    proseMarkdown,
    checklist: parseChecklistSection(checklistLines, moduleId),
    quiz: parseQuizSection(quizLines, moduleId),
  };
}

function toCleanSpokenText(markdownLines: string[]): string {
  const joined = markdownLines
    .map((line) => line.replace(/^\s*[-*]\s+/, '').trim())
    .filter(Boolean)
    .join(' ');

  return joined
    // Remove markdown links keeping display text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove backticked or plain [S#] citations and trailing commas between them
    .replace(/(?:`?\[S\d+\]`?(?:\s*,\s*)?)+/g, '')
    // Remove bold/italic/code formatting tokens
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    // Clean extra spaces before punctuation
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function countWords(text: string): number {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  return tokens.length;
}

function parseAudioScriptFile(filePath: string): CourseAudioScript | null {
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = parseFrontmatter(raw);

  const id = String(data.id ?? '').trim();
  const order = Number(data.order);
  const slug = String(data.slug ?? '').trim();
  const title = String(data.title ?? '').trim();
  const estimatedAudioMinutes = Number(data.estimatedAudioMinutes ?? 7);
  const targetPaceWpm = Number(data.targetPaceWpm ?? 140);
  const tone = String(data.tone ?? 'Cercano y didáctico').trim();

  if (!id || !slug || !title || !Number.isFinite(order)) {
    return null;
  }

  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const segments: AudioScriptSegment[] = [];

  let current: {
    timecode: string;
    title: string;
    voiceDirection?: string;
    visualCue?: string;
    paragraphLines: string[];
    paragraphs: string[];
  } | null = null;

  const flushParagraph = () => {
    if (!current || current.paragraphLines.length === 0) return;
    const text = current.paragraphLines.join(' ').trim();
    if (text) current.paragraphs.push(text);
    current.paragraphLines = [];
  };

  const flushSegment = () => {
    if (!current) return;
    flushParagraph();
    if (current.paragraphs.length > 0) {
      const idx = segments.length + 1;
      segments.push({
        id: `${slug}-seg-${idx}`,
        timecode: current.timecode,
        title: current.title,
        voiceDirection: current.voiceDirection,
        visualCue: current.visualCue,
        paragraphs: current.paragraphs,
        spokenText: toCleanSpokenText(current.paragraphs),
      });
    }
    current = null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    const segMatch = trimmed.match(/^##\s+\[(\d{2}:\d{2})\]\s+(.+)$/);
    if (segMatch) {
      flushSegment();
      current = {
        timecode: segMatch[1],
        title: segMatch[2].trim(),
        paragraphLines: [],
        paragraphs: [],
      };
      continue;
    }

    if (!current) continue;

    if (trimmed === '---') {
      flushParagraph();
      continue;
    }

    const voiceMatch = trimmed.match(/^>\s*\*\*Direcci[oó]n vocal:\*\*\s*(.+)$/i);
    if (voiceMatch) {
      current.voiceDirection = voiceMatch[1].trim();
      continue;
    }

    const visualMatch = trimmed.match(/^>\s*\*\*Apoyo visual sugerido:\*\*\s*(.+)$/i);
    if (visualMatch) {
      current.visualCue = visualMatch[1].trim();
      continue;
    }

    if (trimmed.startsWith('>')) {
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      current.paragraphs.push(trimmed);
      continue;
    }

    current.paragraphLines.push(trimmed);
  }

  flushSegment();

  const totalWords = segments.reduce((acc, seg) => acc + countWords(seg.spokenText), 0);

  return {
    id,
    order,
    slug,
    title,
    estimatedAudioMinutes: Number.isFinite(estimatedAudioMinutes) ? estimatedAudioMinutes : 7,
    targetPaceWpm: Number.isFinite(targetPaceWpm) ? targetPaceWpm : 140,
    tone,
    wordCount: totalWords,
    segments,
    rawMarkdown: raw,
  };
}

function findAudioScriptForModule(cursoDir: string, id: string, slug: string): CourseAudioScript | null {
  const guionesDir = path.join(cursoDir, 'guiones');
  if (!fs.existsSync(guionesDir) || !fs.statSync(guionesDir).isDirectory()) {
    return null;
  }
  const candidate = path.join(guionesDir, `${id}-${slug}.md`);
  if (fs.existsSync(candidate)) {
    return parseAudioScriptFile(candidate);
  }
  const files = fs.readdirSync(guionesDir).filter((f) => f.endsWith('.md') && f !== 'README.md');
  for (const file of files) {
    const parsed = parseAudioScriptFile(path.join(guionesDir, file));
    if (parsed && parsed.slug === slug) {
      return parsed;
    }
  }
  return null;
}

function parseModuleFile(filePath: string, cursoDir: string): CourseModule {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = parseFrontmatter(raw);

  const fileName = path.basename(filePath);
  const id = String(data.id ?? '').trim();
  const order = Number(data.order);
  const slug = String(data.slug ?? '').trim();
  const title = String(data.title ?? '').trim();
  const subtitle = String(data.subtitle ?? '').trim();
  const durationMinutes = Number(data.durationMinutes ?? 25);
  const level = String(data.level ?? 'Inicial').trim();
  const hogariqRoutes = toStringArray(data.hogariqRoutes);
  const sourceIds = toStringArray(data.sourceIds);

  if (!id || !slug || !title || !Number.isFinite(order)) {
    throw new Error(
      `Frontmatter inválido o incompleto en módulo "${fileName}". Campos requeridos: id, order, slug, title.`
    );
  }

  const { proseMarkdown, checklist, quiz } = splitSectionsAndStripInteractive(content, id);
  const objectives = extractObjectives(proseMarkdown);
  const audioScript = findAudioScriptForModule(cursoDir, id, slug);

  return {
    id,
    order,
    slug,
    title,
    subtitle,
    durationMinutes: Number.isFinite(durationMinutes) ? durationMinutes : 25,
    level,
    hogariqRoutes,
    sourceIds,
    objectives,
    contentMarkdown: proseMarkdown,
    checklist,
    quiz,
    audioScript,
  };
}

export function getAllModules(): CourseModule[] {
  const cursoDir = resolveCursoDir();
  const modulosDir = path.join(cursoDir, 'modulos');

  if (!fs.existsSync(modulosDir) || !fs.statSync(modulosDir).isDirectory()) {
    throw new Error(`No se encontró la carpeta de módulos en "${modulosDir}".`);
  }

  const files = fs
    .readdirSync(modulosDir)
    .filter((file) => file.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b));

  const modules = files.map((file) => parseModuleFile(path.join(modulosDir, file), cursoDir));

  if (modules.length === 0) {
    throw new Error(`Se encontraron 0 módulos válidos en "${modulosDir}".`);
  }

  return modules.sort((a, b) => a.order - b.order);
}

export function getAllModuleSummaries(): CourseModuleSummary[] {
  return getAllModules().map((mod) => {
    const { contentMarkdown: _ignoredContent, audioScript, ...summary } = mod;
    void _ignoredContent;
    return {
      ...summary,
      audioDurationMinutes: audioScript?.estimatedAudioMinutes ?? null,
      audioSegmentCount: audioScript?.segments.length ?? 0,
    };
  });
}

export function getAllModuleSlugs(): string[] {
  return getAllModules().map((mod) => mod.slug);
}

export function getModuleBySlug(slug: string): CourseModule | null {
  const modules = getAllModules();
  return modules.find((mod) => mod.slug === slug) ?? null;
}

function readReferenceDoc(
  filePath: string,
  slug: CourseReferenceDoc['slug'],
  fallbackTitle: string
): CourseReferenceDoc | null {
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = parseFrontmatter(raw);
  const trimmed = content.trim();
  const headingMatch = trimmed.match(/^#\s+(.+)$/m);
  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : headingMatch
        ? headingMatch[1].trim()
        : fallbackTitle;

  return {
    slug,
    title,
    contentMarkdown: trimmed,
  };
}

export function getCourseReferences(): CourseReferences {
  const cursoDir = resolveCursoDir();
  return {
    readme: readReferenceDoc(path.join(cursoDir, 'README.md'), 'readme', 'Guía del Curso HogarIQ'),
    fuentes: readReferenceDoc(
      path.join(cursoDir, 'fuentes.md'),
      'fuentes',
      'Fuentes Verificadas del Curso'
    ),
    glosario: readReferenceDoc(
      path.join(cursoDir, 'glosario.md'),
      'glosario',
      'Glosario Financiero Neutral'
    ),
    guionesGuia: readReferenceDoc(
      path.join(cursoDir, 'guiones', 'README.md'),
      'guiones',
      'Guía de Locución y Guiones de Audio'
    ),
    guiasVisuales: readReferenceDoc(
      path.join(cursoDir, 'guias-visuales', 'README.md'),
      'guias-visuales',
      'Guías Visuales y Modo Presentación'
    ),
  };
}

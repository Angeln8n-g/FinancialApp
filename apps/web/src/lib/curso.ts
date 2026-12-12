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
}

export type CourseModuleSummary = Omit<CourseModule, 'contentMarkdown'>;

export interface CourseReferenceDoc {
  slug: 'readme' | 'fuentes' | 'glosario';
  title: string;
  contentMarkdown: string;
}

export interface CourseReferences {
  readme: CourseReferenceDoc | null;
  fuentes: CourseReferenceDoc | null;
  glosario: CourseReferenceDoc | null;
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

function parseModuleFile(filePath: string): CourseModule {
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

  const modules = files.map((file) => parseModuleFile(path.join(modulosDir, file)));

  if (modules.length === 0) {
    throw new Error(`Se encontraron 0 módulos válidos en "${modulosDir}".`);
  }

  return modules.sort((a, b) => a.order - b.order);
}

export function getAllModuleSummaries(): CourseModuleSummary[] {
  return getAllModules().map((mod) => {
    const { contentMarkdown: _ignored, ...summary } = mod;
    void _ignored;
    return summary;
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
  };
}

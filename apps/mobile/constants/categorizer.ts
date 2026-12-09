/**
 * Motor de Auto-Categorización Inteligente para HogarIQ Mobile
 */

export interface KeywordRule {
  keywords: string[];
  categoryPatterns: string[];
}

export const CATEGORY_RULES: KeywordRule[] = [
  {
    keywords: [
      'supermercado', 'super', 'despensa', 'mercado', 'costco', 'walmart', 'mercadona',
      'carrefour', 'jumbo', 'lider', 'exito', 'almuerzo', 'cena', 'desayuno', 'comida',
      'restaurante', 'mcdonalds', 'burger', 'pizza', 'sushi', 'starbucks', 'cafe',
      'uber eats', 'rappi', 'pedidosya', 'didi food', 'panaderia', 'carniceria', 'fruteria',
    ],
    categoryPatterns: ['alimentacion', 'comida', 'supermercado', 'restaurante', 'alimentos', 'groceries'],
  },
  {
    keywords: [
      'uber', 'didi', 'cabify', 'taxi', 'gasolina', 'combustible', 'nafta', 'gasoil',
      'shell', 'texaco', 'chevron', 'ypf', 'estacionamiento', 'parqueo', 'peaje',
      'metro', 'autobus', 'tren', 'sube', 'taller', 'mecanico', 'lavado auto', 'seguro auto',
    ],
    categoryPatterns: ['transporte', 'gasolina', 'combustible', 'vehiculo', 'auto', 'transport'],
  },
  {
    keywords: [
      'luz', 'electricidad', 'cfe', 'enel', 'edenor', 'edesur', 'agua', 'aysa',
      'gas natural', 'internet', 'wifi', 'fibra', 'telefono', 'celular', 'claro',
      'movistar', 'tigo', 'personal', 'alquiler', 'renta', 'condominio', 'expensas', 'mantenimiento',
    ],
    categoryPatterns: ['servicios', 'hogar', 'vivienda', 'servicios basicos', 'utilities', 'bills'],
  },
  {
    keywords: [
      'netflix', 'spotify', 'hbo', 'disney', 'prime video', 'apple', 'youtube',
      'cine', 'cinepolis', 'cinemark', 'teatro', 'concierto', 'videojuego', 'steam',
      'playstation', 'xbox', 'nintendo', 'gimnasio', 'gym', 'smart fit', 'bar', 'cerveza', 'salida',
    ],
    categoryPatterns: ['entretenimiento', 'ocio', 'suscripciones', 'diversion', 'entertainment'],
  },
  {
    keywords: [
      'farmacia', 'medicamento', 'medicina', 'doctor', 'consulta medica', 'dentista',
      'odontologo', 'optica', 'lentes', 'laboratorio', 'analisis', 'hospital',
      'clinica', 'seguro medico', 'eps', 'sanatorio',
    ],
    categoryPatterns: ['salud', 'farmacia', 'medicina', 'bienestar', 'health'],
  },
  {
    keywords: [
      'colegio', 'escuela', 'universidad', 'matricula', 'pension escolar', 'cuota escolar',
      'curso', 'udemy', 'coursera', 'platzi', 'libros', 'utiles', 'papeleria', 'uniforme',
    ],
    categoryPatterns: ['educacion', 'colegio', 'estudios', 'education'],
  },
  {
    keywords: [
      'ropa', 'zapatos', 'tienda', 'zara', 'h&m', 'shein', 'amazon', 'aliexpress',
      'mercadolibre', 'falabella', 'liverpool', 'regalo', 'cumpleanos', 'peluqueria',
      'barberia', 'cosmeticos', 'perfume',
    ],
    categoryPatterns: ['compras', 'ropa', 'personal', 'cuidado personal', 'shopping'],
  },
  {
    keywords: [
      'ahorro', 'inversion', 'cetes', 'plazo fijo', 'fondo', 'meta', 'cripto',
      'bitcoin', 'bolsa', 'acciones',
    ],
    categoryPatterns: ['ahorro', 'inversion', 'metas', 'savings'],
  },
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function suggestCategory(description: string, categories: any[]): any | null {
  if (!description || !categories || categories.length === 0) return null;

  const normalizedDesc = normalizeText(description);

  for (const rule of CATEGORY_RULES) {
    const hasKeyword = rule.keywords.some((kw) => normalizedDesc.includes(normalizeText(kw)));
    if (hasKeyword) {
      const matched = categories.find((cat) =>
        rule.categoryPatterns.some((pattern) => normalizeText(cat.name).includes(pattern)),
      );
      if (matched) return matched;
    }
  }

  const directMatch = categories.find((cat) => {
    const name = normalizeText(cat.name);
    return name.length > 3 && normalizedDesc.includes(name);
  });

  return directMatch || null;
}

export interface CourseStageDefinition {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  moduleOrders: number[];
}

export const COURSE_STAGES: CourseStageDefinition[] = [
  {
    id: 'etapa-1',
    number: 'Etapa 01',
    title: 'Fundamentos del Hogar Financiero',
    subtitle:
      'Ordena tu punto de partida, separa liquidez real de crédito y domina el registro diario sin doble conteo.',
    moduleOrders: [1, 2],
  },
  {
    id: 'etapa-2',
    number: 'Etapa 02',
    title: 'Control Mensual, Resiliencia y Liquidez',
    subtitle:
      'Calcula tu Disponible Hoy, blinda tu hogar con un fondo de emergencia y elimina fugas en suscripciones.',
    moduleOrders: [3, 4, 5],
  },
  {
    id: 'etapa-3',
    number: 'Etapa 03',
    title: 'Deudas, Familia y Patrimonio Sostenible',
    subtitle:
      'Sal de deudas con método, coordina finanzas en pareja e hijos y proyecta tu patrimonio protegiendo tus datos.',
    moduleOrders: [6, 7, 8],
  },
];

export function getStageForOrder(order: number): CourseStageDefinition {
  return (
    COURSE_STAGES.find((stage) => stage.moduleOrders.includes(order)) ?? COURSE_STAGES[0]
  );
}

import {
  BoardTile,
  EventTheme,
  GameCategory,
  SurpriseEvent,
} from '../types/game';

export const CATEGORY_META: {
  id: GameCategory;
  label: string;
  shortLabel: string;
  tagline: string;
}[] = [
  {
    id: 'verdad',
    label: 'Verdad',
    shortLabel: 'Verdad',
    tagline: 'Preguntas íntimas y confesiones sin filtro',
  },
  {
    id: 'reto',
    label: 'Reto',
    shortLabel: 'Reto',
    tagline: 'Desafíos atrevidos con consentimiento mutuo',
  },
  {
    id: 'yo_nunca',
    label: 'Yo nunca',
    shortLabel: 'Yo Nunca',
    tagline: 'Secretos y experiencias compartidas sin censura',
  },
  {
    id: 'quien_probable',
    label: '¿Quién es más probable?',
    shortLabel: 'Más Probable',
    tagline: 'Voto secreto de pareja sin tabúes',
  },
  {
    id: 'sin_censura',
    label: 'Sin censura',
    shortLabel: 'Sin Censura',
    tagline: 'Confesiones profundas y desafíos intensos',
  },
  {
    id: 'doble_desafio',
    label: 'Doble desafío',
    shortLabel: 'Doble Desafío',
    tagline: 'Retos y situaciones hipotéticas para ambos',
  },
  {
    id: 'sorpresa',
    label: 'Sorpresa',
    shortLabel: 'Sorpresa',
    tagline: 'Cartas inesperadas y giros de la noche',
  },
];

export const EVENT_THEME_LABELS: Record<EventTheme, string> = {
  confesion_doble: 'Confesión doble',
  pregunta_cruzada: 'Pregunta cruzada',
  reto_ambos: 'Reto para ambos',
  cambio_turno: 'Cambio de turno',
  carta_sorpresa: 'Carta sorpresa',
  desafio_especial: 'Desafío especial',
  celos_atraccion_fantasia: 'Celos, atracción y fantasías',
  situacion_hipotetica: 'Situación hipotética',
};

export const SURPRISE_EVENTS: SurpriseEvent[] = [
  {
    id: 'ev-01',
    title: 'Confesión Doble',
    description:
      'Ambos responden en voz alta la misma pregunta íntima sin esquivar detalles.',
    theme: 'confesion_doble',
    effectType: 'both_answer',
    durationRounds: 1,
  },
  {
    id: 'ev-02',
    title: 'Pregunta Cruzada',
    description:
      'Quien tiene el turno formula una pregunta directa y atrevida a su pareja (si prefiere, puede saltarla sin explicaciones).',
    theme: 'pregunta_cruzada',
    effectType: 'cross_question',
    durationRounds: 1,
  },
  {
    id: 'ev-03',
    title: 'Reto para Ambos Jugadores',
    description:
      'Los dos participan juntos en un reto de cercanía durante 30 segundos, siempre con consentimiento mutuo.',
    theme: 'reto_ambos',
    effectType: 'both_dare',
    durationRounds: 1,
  },
  {
    id: 'ev-04',
    title: 'Cambia de Posición',
    description:
      'Intercambian inmediatamente sus fichas y casillas dentro del tablero.',
    theme: 'cambio_turno',
    effectType: 'swap_positions',
    durationRounds: 1,
  },
  {
    id: 'ev-05',
    title: 'Vuelve a Lanzar el Dado',
    description:
      'Tu turno continúa: conservas el control para lanzar el dado una vez más.',
    theme: 'cambio_turno',
    effectType: 'extra_roll',
    durationRounds: 1,
  },
  {
    id: 'ev-06',
    title: 'Carta Sorpresa Inmediata',
    description:
      'Se revela al instante una carta sorpresa aleatoria de la noche para el jugador en turno.',
    theme: 'carta_sorpresa',
    effectType: 'surprise_card',
    durationRounds: 1,
  },
  {
    id: 'ev-07',
    title: 'Celos, Atracción o Fantasía',
    description:
      'Ronda especial sobre celos, atracción física o fantasías hipotéticas sin nombres ni juicios.',
    theme: 'celos_atraccion_fantasia',
    effectType: 'jealousy_fantasy',
    durationRounds: 1,
  },
  {
    id: 'ev-08',
    title: 'Situación Hipotética para Ambos',
    description:
      'Imaginen un escenario ficticio en pareja y respondan cómo actuaría cada uno si nadie los juzgara.',
    theme: 'situacion_hipotetica',
    effectType: 'hypothetical_both',
    durationRounds: 1,
  },
  {
    id: 'ev-09',
    title: 'Impulso de Dos Casillas',
    description:
      'Avanzas automáticamente 2 casillas adicionales en el camino hacia la meta.',
    theme: 'desafio_especial',
    effectType: 'advance_2',
    durationRounds: 1,
  },
  {
    id: 'ev-10',
    title: 'Salto Triple',
    description:
      'Desafío especial completado: avanzas 3 casillas hacia la casilla 40.',
    theme: 'desafio_especial',
    effectType: 'advance_3',
    durationRounds: 1,
  },
  {
    id: 'ev-11',
    title: 'Paso Atrás Táctico',
    description:
      'Retrocedes 2 casillas en el tablero para mantener el suspenso del recorrido.',
    theme: 'cambio_turno',
    effectType: 'retreat_2',
    durationRounds: 1,
  },
  {
    id: 'ev-12',
    title: 'Turno Invertido',
    description:
      'Cambia el turno: el jugador que esperaba toma el mando en la siguiente ronda.',
    theme: 'cambio_turno',
    effectType: 'skip_turn',
    durationRounds: 1,
  },
  {
    id: 'ev-13',
    title: 'Elige Categoría para tu Pareja',
    description:
      'Decides qué categoría (Verdad, Reto, Yo Nunca o Sin Censura) juega tu pareja en este momento.',
    theme: 'desafio_especial',
    effectType: 'choose_category',
    durationRounds: 1,
  },
  {
    id: 'ev-14',
    title: 'Doble Puntuación Nocturna',
    description:
      'Durante las próximas 3 rondas, cada desafío cumplido suma el doble en el marcador opcional.',
    theme: 'desafio_especial',
    effectType: 'double_points',
    durationRounds: 3,
  },
  {
    id: 'ev-15',
    title: 'Escudo de Confianza',
    description:
      'Comodín activo durante 2 rondas para cambiar de tarjeta sin perder el ritmo de juego.',
    theme: 'desafio_especial',
    effectType: 'immunity',
    durationRounds: 2,
  },
  {
    id: 'ev-16',
    title: 'Modo Susurro',
    description:
      'Durante 2 rondas, todas las confesiones y respuestas se dicen cerca del oído.',
    theme: 'reto_ambos',
    effectType: 'custom_rule',
    durationRounds: 2,
  },
  {
    id: 'ev-17',
    title: 'Mirada de 45 Segundos',
    description:
      'Ambos dejan el teléfono a un lado y se miran en silencio 45 segundos antes de continuar.',
    theme: 'reto_ambos',
    effectType: 'both_dare',
    durationRounds: 1,
  },
  {
    id: 'ev-18',
    title: 'Verdad Cruzada sobre Atracción',
    description:
      'Cada uno confiesa qué gesto o detalle físico del otro le resulta más irresistible hoy.',
    theme: 'celos_atraccion_fantasia',
    effectType: 'cross_question',
    durationRounds: 1,
  },
  {
    id: 'ev-19',
    title: 'Tu Pareja Diseña el Reto',
    description:
      'Tu pareja propone un reto breve y consentido para este turno; siempre puedes saltarlo sin dar explicaciones.',
    theme: 'desafio_especial',
    effectType: 'partner_dare',
    durationRounds: 1,
  },
  {
    id: 'ev-20',
    title: 'Confesión Simultánea',
    description:
      'A la cuenta de tres, ambos dicen un deseo pendiente para cumplir juntos antes de que termine el mes.',
    theme: 'confesion_doble',
    effectType: 'both_answer',
    durationRounds: 1,
  },
  {
    id: 'ev-21',
    title: 'Fantasía Hipotética Compartida',
    description:
      'Construyan en voz alta una fantasía ficticia paso a paso (si involucra terceros, siempre como escenario puramente hipotético).',
    theme: 'celos_atraccion_fantasia',
    effectType: 'hypothetical_both',
    durationRounds: 1,
  },
  {
    id: 'ev-22',
    title: 'Escenario de Hotel Desconocido',
    description:
      'Situación hipotética: despiertan en una suite privada sin relojes ni teléfonos; cada uno describe qué haría primero.',
    theme: 'situacion_hipotetica',
    effectType: 'hypothetical_both',
    durationRounds: 1,
  },
  {
    id: 'ev-23',
    title: 'Contacto Cómplice',
    description:
      'Durante 3 rondas mantienen contacto físico consensuado (mano o brazo) mientras responden.',
    theme: 'reto_ambos',
    effectType: 'custom_rule',
    durationRounds: 3,
  },
  {
    id: 'ev-24',
    title: 'Sorpresa de Media Noche',
    description:
      'Se abre una tarjeta sorpresa al azar y quien la complete gana turno extra en su siguiente jugada.',
    theme: 'carta_sorpresa',
    effectType: 'surprise_card',
    durationRounds: 1,
  },
  {
    id: 'ev-25',
    title: 'Pregunta de Celos Sinceros',
    description:
      'Ambos responden con respeto qué situación hipotética de celos preferirían evitar y cómo les gusta recibir seguridad.',
    theme: 'celos_atraccion_fantasia',
    effectType: 'jealousy_fantasy',
    durationRounds: 1,
  },
  {
    id: 'ev-26',
    title: 'Reto de Seducción Breve',
    description:
      'Durante 25 segundos, ambos buscan provocar una sonrisa o suspiro en el otro usando solo la voz y la mirada.',
    theme: 'reto_ambos',
    effectType: 'both_dare',
    durationRounds: 1,
  },
  {
    id: 'ev-27',
    title: 'Espejo de Fichas',
    description:
      'Cambio inmediato de posiciones en el tablero: quien iba detrás toma el lugar de quien iba delante.',
    theme: 'cambio_turno',
    effectType: 'swap_positions',
    durationRounds: 1,
  },
  {
    id: 'ev-28',
    title: 'Ronda de Preguntas Relámpago',
    description:
      'Durante 30 segundos se hacen preguntas cruzadas rápidas; cualquiera puede pasar una pregunta sin justificarse.',
    theme: 'pregunta_cruzada',
    effectType: 'cross_question',
    durationRounds: 1,
  },
  {
    id: 'ev-29',
    title: 'Atajo Nocturno',
    description:
      'Avanzas 2 casillas y el turno pasa con regla de sinceridad total en la próxima carta.',
    theme: 'desafio_especial',
    effectType: 'advance_2',
    durationRounds: 1,
  },
  {
    id: 'ev-30',
    title: 'Doble Confesión de Primera Vez',
    description:
      'Ambos comparten qué fue lo primero que les llamó la atención en su primer encuentro íntimo o romántico.',
    theme: 'confesion_doble',
    effectType: 'both_answer',
    durationRounds: 1,
  },
  {
    id: 'ev-31',
    title: 'Situación Hipotética: Viaje Sin Regreso',
    description:
      'Si tuvieran que improvisar una escapada de 48 horas esta misma noche, ¿qué empacaría cada uno pensando en los dos?',
    theme: 'situacion_hipotetica',
    effectType: 'hypothetical_both',
    durationRounds: 1,
  },
  {
    id: 'ev-32',
    title: 'Dado Caliente',
    description:
      'Ganas un lanzamiento extra inmediatamente en el tablero.',
    theme: 'cambio_turno',
    effectType: 'extra_roll',
    durationRounds: 1,
  },
];

// 40 casillas con las 7 categorías solicitadas:
// VERDAD, RETO, YO NUNCA, EVENTO, SIN CENSURA, DOBLE DESAFÍO, SORPRESA
export const BOARD_TILES: BoardTile[] = [
  { index: 0, label: 'Salida', type: 'inicio' },
  { index: 1, label: 'Verdad', type: 'verdad' },
  { index: 2, label: 'Yo Nunca', type: 'yo_nunca' },
  { index: 3, label: 'Reto', type: 'reto' },
  { index: 4, label: 'Evento', type: 'evento' },
  { index: 5, label: 'Doble Desafío', type: 'doble_desafio' },
  { index: 6, label: 'Sin Censura', type: 'sin_censura' },
  { index: 7, label: 'Sorpresa', type: 'sorpresa' },
  { index: 8, label: 'Verdad', type: 'verdad' },
  { index: 9, label: 'Reto', type: 'reto' },
  { index: 10, label: 'Yo Nunca', type: 'yo_nunca' },
  { index: 11, label: 'Evento', type: 'evento' },
  { index: 12, label: 'Sin Censura', type: 'sin_censura' },
  { index: 13, label: 'Doble Desafío', type: 'doble_desafio' },
  { index: 14, label: 'Verdad', type: 'verdad' },
  { index: 15, label: 'Sorpresa', type: 'sorpresa' },
  { index: 16, label: 'Reto', type: 'reto' },
  { index: 17, label: 'Evento', type: 'evento' },
  { index: 18, label: 'Yo Nunca', type: 'yo_nunca' },
  { index: 19, label: 'Sin Censura', type: 'sin_censura' },
  { index: 20, label: 'Doble Desafío', type: 'doble_desafio' },
  { index: 21, label: 'Verdad', type: 'verdad' },
  { index: 22, label: 'Evento', type: 'evento' },
  { index: 23, label: 'Sorpresa', type: 'sorpresa' },
  { index: 24, label: 'Reto', type: 'reto' },
  { index: 25, label: 'Sin Censura', type: 'sin_censura' },
  { index: 26, label: 'Yo Nunca', type: 'yo_nunca' },
  { index: 27, label: 'Doble Desafío', type: 'doble_desafio' },
  { index: 28, label: 'Evento', type: 'evento' },
  { index: 29, label: 'Verdad', type: 'verdad' },
  { index: 30, label: 'Reto', type: 'reto' },
  { index: 31, label: 'Sorpresa', type: 'sorpresa' },
  { index: 32, label: 'Sin Censura', type: 'sin_censura' },
  { index: 33, label: 'Evento', type: 'evento' },
  { index: 34, label: 'Yo Nunca', type: 'yo_nunca' },
  { index: 35, label: 'Doble Desafío', type: 'doble_desafio' },
  { index: 36, label: 'Reto', type: 'reto' },
  { index: 37, label: 'Sin Censura', type: 'sin_censura' },
  { index: 38, label: 'Evento', type: 'evento' },
  { index: 39, label: 'Gran Final', type: 'meta' },
];

// The words, the figures and the start of each scene. Move a start here and picture and sound follow.
// Figures: the live app, 27 Dec 2026, one made-up person, one ask each (../film-r6/figures.json). Scene 3: the live app, 30 Dec 2026, nothing typed (learned.js).
export const FPS = 30, SECONDS = 52;
export const T = { type: 7, learn: 15, pass: 22, poori: 30.5, less: 36.5, turn: 39.1, end: 45 };
export const PAPER = '#F2ECE1', CARD = '#FAF6EE', INK = '#1D1A16', INK2 = '#4A4238', CLAY = '#B0613D', CLAYT = '#9A4F2E', LINE = '#DCD1BF', OLIVE = '#6B7A3A', OCHRE = '#B8862D';
export const H = {
  ready: ['Lunch is ready.', 'How much is yours?'], type: ['Type what’s cooked.', 'Get your share.'], learn: ['After two days,', 'nothing to type.'],
  pass: ['Passed over on two days?', 'Lunch leaves it out.'], poori: ['Five pooris?', 'Type it in.'], less: ['Same dishes.', 'Smaller lunch.'],
};
export const W = { typed: 'rice, sambar, beans palya', ate: '5 pooris with saagu', days: ['Monday', 'Wednesday', 'Friday'], added: 'Paneer and curd added for protein', fine: 'Weights are for cooked food. Amounts are estimates.', reply: 'Reply ‘plate’ for the link.' };
export const ROWS: [string, number, number, string][] = [['Sambar', 420, 250, CLAY], ['Beans palya', 200, 220, OLIVE], ['Rice', 150, 80, OCHRE]];
export const KCAL = [612, 322];

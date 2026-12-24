import { ltr } from '../translateQuiz';
import { int, pick, wrongNumbers, type GeneratedQuestion, type Rng, type Template } from './types';

// Every answer is computed here, never typed by hand. Wrong answers are
// built from real mistakes (forgot to carry, wrong order of operations...).

const KIDS = [
  { he: 'נועה', en: 'Noa', f: true },
  { he: 'איתי', en: 'Itai', f: false },
  { he: 'מאיה', en: 'Maya', f: true },
  { he: 'עומר', en: 'Omer', f: false },
  { he: 'תמר', en: 'Tamar', f: true },
  { he: 'יונתן', en: 'Yonatan', f: false },
];
const GOODS = [
  { he: 'מחברות', en: 'notebooks' },
  { he: 'כדורים', en: 'balls' },
  { he: 'ספרים', en: 'books' },
  { he: 'חולצות', en: 'shirts' },
  { he: 'משחקים', en: 'games' },
  { he: 'פוסטרים', en: 'posters' },
];

function q(tpl: string, sig: (string | number)[], he: string, en: string, answer: number | string, wrong: string[]): GeneratedQuestion {
  return { key: `m:${tpl}:${sig.join(',')}`, he, en, answer: String(answer), wrong };
}

function clock(mins: number): string {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const solveHe = (expr: string) => ltr(expr);

export const olderTemplates: Template[] = [
  {
    id: 'missing', min: 1, max: 3,
    make: (r, lv) => {
      const hi = [0, 40, 90, 400][lv];
      const a = int(r, 12, hi), b = int(r, 11, hi);
      const plus = r() < 0.5;
      const expr = plus ? `? + ${b} = ${a + b}` : `? - ${b} = ${a}`;
      const ans = plus ? a : a + b;
      const slip = plus ? a + 2 * b : Math.abs(a - b);
      return q('missing', [plus ? 1 : 0, a, b], `איזה מספר חסר?\n${solveHe(expr)}`, `Which number is missing?\n${expr}`, ans, wrongNumbers(r, ans, [ans + (r() < 0.5 ? 10 : -10), slip]));
    },
  },
  {
    id: 'addsub', min: 1, max: 3,
    make: (r, lv) => {
      const [lo, hi] = [[0, 0], [15, 70], [60, 300], [150, 900]][lv];
      const a = int(r, lo, hi), b = int(r, lo, hi);
      const plus = r() < 0.5;
      const [x, y] = plus ? [a, b] : [Math.max(a, b) + 7, Math.min(a, b)];
      const ans = plus ? x + y : x - y;
      const expr = `${x} ${plus ? '+' : '-'} ${y} = ?`;
      return q('addsub', [plus ? 1 : 0, x, y], expr, expr, ans, wrongNumbers(r, ans, [ans - 10, ans + 10]));
    },
  },
  {
    id: 'mul', min: 1, max: 4,
    make: (r, lv) => {
      const a = lv === 1 ? int(r, 3, 9) : lv === 2 ? int(r, 6, 12) : lv === 3 ? int(r, 13, 45) : int(r, 24, 98);
      const b = lv <= 2 ? int(r, 4, 9) : lv === 3 ? int(r, 3, 9) : int(r, 6, 15);
      const expr = `${a} × ${b} = ?`;
      return q('mul', [a, b], expr, expr, a * b, wrongNumbers(r, a * b, [a * (b + 1), a * b - 10], lv < 3 ? 2 : 10));
    },
  },
  {
    id: 'div', min: 2, max: 4,
    make: (r, lv) => {
      const b = int(r, 3, lv === 4 ? 15 : 9), ans = lv === 2 ? int(r, 4, 12) : int(r, 12, 40);
      const expr = `${b * ans} ÷ ${b} = ?`;
      return q('div', [b, ans], expr, expr, ans, wrongNumbers(r, ans, [ans + 1, ans - 2]));
    },
  },
  {
    id: 'order', min: 3, max: 5,
    make: (r, lv) => {
      const a = int(r, 4, 20), b = int(r, 3, 9), c = int(r, 3, 9);
      if (lv === 3 || r() < 0.4) {
        const expr = `${a} + ${b} × ${c} = ?`;
        return q('order', ['a', a, b, c], expr, expr, a + b * c, wrongNumbers(r, a + b * c, [(a + b) * c, a + b + c]));
      }
      const d = int(r, 2, 9);
      const top = b * c + a;
      const expr = `(${top} - ${a}) ÷ ${b} + ${d} = ?`;
      return q('order', ['b', a, b, c, d], expr, expr, c + d, wrongNumbers(r, c + d, [c - d, c + d + b]));
    },
  },
  {
    id: 'shop', min: 1, max: 4,
    make: (r, lv) => {
      const kid = pick(r, KIDS), g = pick(r, GOODS);
      const n = int(r, 2, lv < 3 ? 5 : 8), price = int(r, 4, lv < 3 ? 12 : 34);
      const total = n * price;
      const bill = [50, 100, 200, 300, 500].find((x) => x > total)!;
      if (lv <= 1) {
        return q('shop', ['t', n, price, g.en], `${kid.he} ${kid.f ? 'קנתה' : 'קנה'} ${n} ${g.he}. כל אחד מהפריטים עולה ${price} ₪. כמה זה עולה ביחד?`, `${kid.en} bought ${n} ${g.en} for ${price} ₪ each. How much is that together?`, total, wrongNumbers(r, total, [n + price, total + price]));
      }
      const ans = bill - total;
      return q('shop', ['c', n, price, g.en], `${kid.he} ${kid.f ? 'קנתה' : 'קנה'} ${n} ${g.he} במחיר ${price} ₪ לפריט ${kid.f ? 'ושילמה' : 'ושילם'} עם ${bill} ₪. כמה עודף ${kid.f ? 'קיבלה' : 'קיבל'}?`, `${kid.en} bought ${n} ${g.en} for ${price} ₪ each and paid with ${bill} ₪. How much change?`, ans, wrongNumbers(r, ans, [total, bill - price]));
    },
  },
  {
    id: 'time', min: 2, max: 4,
    make: (r, lv) => {
      const start = int(r, 14, 19) * 60 + int(r, 0, 11) * 5;
      const len = lv === 2 ? int(r, 4, 11) * 5 : int(r, 14, 32) * 5;
      const what = pick(r, [{ he: 'סרט', en: 'A movie' }, { he: 'חוג', en: 'A class' }, { he: 'מסיבה', en: 'A party' }, { he: 'משחק', en: 'A match' }]);
      const f = what.he === 'מסיבה';
      return q('time', [start, len, what.en], `${what.he} ${f ? 'מתחילה' : 'מתחיל'} בשעה ${clock(start)} ${f ? 'ונמשכת' : 'ונמשך'} ${len} דקות. מתי ${f ? 'היא נגמרת' : 'הוא נגמר'}?`, `${what.en} starts at ${clock(start)} and lasts ${len} minutes. When does it end?`, clock(start + len), [clock(start + len + (r() < 0.5 ? 10 : -10)), clock(start + len + (r() < 0.5 ? 60 : -60))]);
    },
  },
  {
    id: 'share', min: 2, max: 4,
    make: (r, lv) => {
      const kids = int(r, 3, 8), each = int(r, 4, lv === 2 ? 9 : 18), rem = lv === 2 ? 0 : int(r, 1, kids - 1);
      const total = kids * each + rem;
      if (lv === 2) return q('share', [kids, each, 0], `חילקו ${total} סוכריות שווה בשווה בין ${kids} ילדים. כמה קיבל כל אחד?`, `${total} candies are shared equally between ${kids} kids. How many does each get?`, each, wrongNumbers(r, each, [each + 1, each + kids]));
      return q('share', [kids, each, rem], `חילקו ${total} סוכריות שווה בשווה בין ${kids} ילדים. כמה סוכריות נשארו בלי חלוקה?`, `${total} candies are shared equally between ${kids} kids. How many are left over?`, rem, wrongNumbers(r, rem, [each]));
    },
  },
  {
    id: 'fracOf', min: 3, max: 5,
    make: (r, lv) => {
      const [n, d] = pick(r, lv === 3 ? [[1, 2], [1, 3], [1, 4], [3, 4], [2, 3], [1, 5]] : [[3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [4, 7]]);
      const unit = int(r, 3, lv === 3 ? 12 : 20);
      const ans = n * unit;
      return q('fracOf', [n, d, unit], `כמה הם ${ltr(`${n}/${d}`)} מתוך ${d * unit}?`, `What is ${n}/${d} of ${d * unit}?`, ans, wrongNumbers(r, ans, [n === 1 ? unit + d : unit, d * unit - ans]));
    },
  },
  {
    id: 'percent', min: 3, max: 5,
    make: (r, lv) => {
      const p = pick(r, lv === 3 ? [10, 20, 25, 50] : lv === 4 ? [5, 15, 30, 40, 75] : [35, 45, 55, 60, 85]);
      const base = int(r, 2, lv === 3 ? 12 : 20) * 20;
      const ans = (base * p) / 100;
      return q('percent', [p, base], `כמה הם ${ltr(`${p}%`)} מתוך ${base}?`, `What is ${p}% of ${base}?`, ans, wrongNumbers(r, ans, [ans + base / 10, ans / 2]));
    },
  },
  {
    id: 'seq', min: 1, max: 3,
    make: (r, lv) => {
      const step = int(r, 2, [0, 6, 12, 25][lv]) * (r() < 0.65 ? 1 : -1);
      const start = step > 0 ? int(r, 1, 40) : int(r, 60, 120) + 4 * -step;
      const seq = [0, 1, 2, 3].map((i) => start + i * step);
      const ans = start + 4 * step;
      const expr = `${seq.join(', ')}, ?`;
      return q('seq', [start, step], `מה המספר הבא בסדרה?\n${ltr(expr)}`, `What comes next?\n${expr}`, ans, wrongNumbers(r, ans, [ans + (step > 0 ? 1 : -1), ans - step]));
    },
  },
  {
    id: 'seqHard', min: 4, max: 6,
    make: (r) => {
      const kind = int(r, 0, 2);
      let seq: number[], ans: number;
      const a = int(r, 1, 9);
      if (kind === 0) {
        const m = int(r, 2, 3);
        seq = [0, 1, 2, 3].map((i) => a * m ** i);
        ans = a * m ** 4;
      } else if (kind === 1) {
        const d = int(r, 1, 4);
        seq = [a];
        for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + d * i);
        ans = seq[4] + d * 5;
      } else {
        const b = int(r, a + 1, a + 8);
        seq = [a, b];
        while (seq.length < 5) seq.push(seq[seq.length - 1] + seq[seq.length - 2]);
        ans = seq[4] + seq[3];
      }
      const last = seq[seq.length - 1];
      const expr = `${seq.join(', ')}, ?`;
      return q('seqHard', [kind, ...seq], `מה המספר הבא בסדרה?\n${ltr(expr)}`, `What comes next?\n${expr}`, ans, wrongNumbers(r, ans, [last + (last - seq[seq.length - 2]), ans + int(r, 1, 3)]));
    },
  },
  {
    id: 'rect', min: 2, max: 5,
    make: (r, lv) => {
      const a = int(r, 3, 9 + lv * 2), b = a + int(r, 1, 8);
      const area = lv > 2 && r() < 0.6;
      if (lv >= 4 && r() < 0.5) {
        return q('rect', ['s', a, b], `שטח של מלבן הוא ${a * b} סמ״ר ואורך צלע אחת הוא ${b} ס״מ. מה אורך הצלע השנייה בס״מ?`, `A rectangle has an area of ${a * b} cm² and one side is ${b} cm. How long is the other side in cm?`, a, wrongNumbers(r, a, [a * b - b, a + 2]));
      }
      const ans = area ? a * b : 2 * (a + b);
      return q('rect', [area ? 'a' : 'p', a, b], `צלעות של מלבן הן ${a} ס״מ ו-${b} ס״מ. מה ${area ? 'השטח שלו בסמ״ר' : 'ההיקף שלו בס״מ'}?`, `A rectangle's sides are ${a} cm and ${b} cm. What is its ${area ? 'area in cm²' : 'perimeter in cm'}?`, ans, wrongNumbers(r, ans, [area ? 2 * (a + b) : a * b, a + b]));
    },
  },
  {
    id: 'round', min: 2, max: 3,
    make: (r, lv) => {
      const unit = lv === 2 ? 10 : 100;
      let n = int(r, 12, 980) * (lv === 2 ? 1 : 9) + 3;
      if (n % unit === 0 || n % unit === unit / 2) n += 1;
      const ans = Math.round(n / unit) * unit;
      const other = ans > n ? ans - unit : ans + unit;
      return q('round', [n, unit], `עגלו את ${n} ל${unit === 10 ? 'עשרת' : 'מאה'} הקרובה.`, `Round ${n} to the nearest ${unit}.`, ans, [String(other), String(ans > n ? ans + unit : ans - unit >= 0 ? ans - unit : ans + 2 * unit)]);
    },
  },
  {
    id: 'fracCmp', min: 3, max: 4,
    make: (r) => {
      const all: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [7, 8], [3, 10], [7, 10]];
      const chosen: [number, number][] = [];
      while (chosen.length < 3) {
        const f = pick(r, all);
        if (!chosen.some((c) => Math.abs(c[0] / c[1] - f[0] / f[1]) < 0.08)) chosen.push(f);
      }
      const big = r() < 0.5;
      chosen.sort((x, y) => (big ? y[0] / y[1] - x[0] / x[1] : x[0] / x[1] - y[0] / y[1]));
      const s = chosen.map((c) => c.join('/'));
      return q('fracCmp', [big ? 1 : 0, ...s], `איזה שבר הוא ה${big ? 'גדול' : 'קטן'} ביותר?`, `Which fraction is the ${big ? 'largest' : 'smallest'}?`, s[0], [s[1], s[2]]);
    },
  },
  {
    id: 'units', min: 3, max: 4,
    make: (r) => {
      const u = pick(r, [
        { f: 1000, he: ['קילומטרים', 'מטרים'], en: ['km', 'meters'] },
        { f: 1000, he: ['קילוגרמים', 'גרמים'], en: ['kg', 'grams'] },
        { f: 1000, he: ['ליטרים', 'מיליליטרים'], en: ['liters', 'milliliters'] },
        { f: 100, he: ['מטרים', 'סנטימטרים'], en: ['meters', 'centimeters'] },
        { f: 60, he: ['שעות', 'דקות'], en: ['hours', 'minutes'] },
      ]);
      const n = int(r, 2, 9) + pick(r, [0, 0.5]);
      const ans = n * u.f;
      return q('units', [n, u.f, u.en[0]], `כמה ${u.he[1]} יש ב-${n} ${u.he[0]}?`, `How many ${u.en[1]} are in ${n} ${u.en[0]}?`, ans, wrongNumbers(r, ans, u.f === 60 ? [n * 100, n * 30] : [ans / 10, ans * 10]));
    },
  },
  {
    id: 'decimal', min: 4, max: 5,
    make: (r) => {
      const a = int(r, 12, 95) / 10, b = int(r, 105, 899) / 100;
      const ans = Math.round((a + b) * 100) / 100;
      const expr = `${a} + ${b} = ?`;
      return q('decimal', [a, b], expr, expr, ans, wrongNumbers(r, ans, [ans + 0.1, ans - 1], 0.1));
    },
  },
  {
    id: 'goals', min: 3, max: 5,
    make: (r) => {
      const w = int(r, 4, 16), d = int(r, 2, 9), l = int(r, 2, 7);
      const ans = 3 * w + d;
      return q('goals', [w, d, l], `בליגת כדורגל מקבלים 3 נקודות על ניצחון, נקודה על תיקו ו-0 על הפסד. לקבוצה יש ${w} ניצחונות, ${d} תוצאות תיקו ו-${l} הפסדים. כמה נקודות יש לה?`, `In a football league a win is 3 points, a draw is 1 and a loss is 0. A team has ${w} wins, ${d} draws and ${l} losses. How many points?`, ans, wrongNumbers(r, ans, [w + d, 3 * (w + d)]));
    },
  },
  {
    id: 'eq1', min: 4, max: 4,
    make: (r) => {
      const x = int(r, 3, 25), a = int(r, 3, 9), times = r() < 0.5;
      const b = int(r, 8, 60);
      const expr = times ? `${a}x = ${a * x}` : `x + ${b} = ${x + b}`;
      return q('eq1', [times ? 'm' : 'a', times ? a : b, x], `כמה שווה x?\n${ltr(expr)}`, `What is x?\n${expr}`, x, wrongNumbers(r, x, [times ? a * x - a : x + 2 * b]));
    },
  },
  {
    id: 'eq2', min: 4, max: 6,
    make: (r, lv) => {
      const x = int(r, 2, 14), a = int(r, 2, 9), b = int(r, 3, 30), plus = r() < 0.5;
      if (lv === 6) {
        const c = int(r, 1, a - 1 || 1);
        const a2 = a === c ? a + 1 : a;
        const expr = `${a2}x + ${b} = ${c === 1 ? '' : c}x + ${(a2 - c) * x + b}`;
        return q('eq2', ['b', a2, b, c, x], `כמה שווה x?\n${ltr(expr)}`, `What is x?\n${expr}`, x, wrongNumbers(r, x, [x + 2]));
      }
      const expr = `${a}x ${plus ? '+' : '-'} ${b} = ${plus ? a * x + b : a * x - b}`;
      return q('eq2', [a, plus ? b : -b, x], `כמה שווה x?\n${ltr(expr)}`, `What is x?\n${expr}`, x, wrongNumbers(r, x, [x + 2, x - 1]));
    },
  },
  {
    id: 'discount', min: 4, max: 6,
    make: (r, lv) => {
      const p = pick(r, lv === 4 ? [10, 20, 25, 50] : [15, 30, 35, 40]), base = int(r, 3, 20) * 20;
      const ans = base - (base * p) / 100;
      const thing = pick(r, [{ he: 'חולצת כדורגל', en: 'A football shirt' }, { he: 'אוזניות', en: 'A headset' }, { he: 'נעליים', en: 'A pair of shoes' }, { he: 'תיק גב', en: 'A backpack' }]);
      return q('discount', [p, base, thing.en], `המחיר הרגיל של ${thing.he} הוא ${base} ₪, ויש הנחה של ${ltr(`${p}%`)}. מה המחיר אחרי ההנחה בשקלים?`, `${thing.en} costs ${base} ₪ and is ${p}% off. What is the new price in shekels?`, ans, wrongNumbers(r, ans, [(base * p) / 100, base - p]));
    },
  },
  {
    id: 'ratio', min: 4, max: 6,
    make: (r) => {
      let a = int(r, 1, 5), b = int(r, 2, 7);
      if (a === b) b += 1;
      const g = gcd(a, b);
      a /= g;
      b /= g;
      const k = int(r, 3, 12), total = (a + b) * k;
      return q('ratio', [a, b, k], `בקבוצה יש ${total} ילדים. היחס בין בנים לבנות הוא ${ltr(`${a}:${b}`)}. כמה בנות יש?`, `A group has ${total} kids. The ratio of boys to girls is ${a}:${b}. How many girls are there?`, b * k, wrongNumbers(r, b * k, [a * k, total / 2 === b * k ? total : Math.floor(total / 2)]));
    },
  },
  {
    id: 'average', min: 4, max: 6,
    make: (r, lv) => {
      const n = lv === 4 ? 3 : 4, avg = int(r, 6, 40);
      const spread = Math.min(5, avg - 1);
      const nums = Array.from({ length: n - 1 }, () => avg + int(r, -spread, spread));
      const last = avg * n - nums.reduce((s, x) => s + x, 0);
      if (last < 0) nums.fill(avg);
      const all = [...nums, last < 0 ? avg : last];
      if (lv === 6) return q('average', ['m', avg, ...all], `הממוצע של ${n} מספרים הוא ${avg}. שלושה מהם הם ${ltr(all.slice(0, 3).join(', '))}. מה המספר הרביעי?`, `The average of ${n} numbers is ${avg}. Three of them are ${all.slice(0, 3).join(', ')}. What is the fourth?`, all[3], wrongNumbers(r, all[3], [avg, all[3] + n]));
      return q('average', all, `מה הממוצע של המספרים ${ltr(all.join(', '))}?`, `What is the average of ${all.join(', ')}?`, avg, wrongNumbers(r, avg, [avg + 2, avg - 1]));
    },
  },
  {
    id: 'neg', min: 4, max: 6,
    make: (r, lv) => {
      const a = int(r, 2, 15), b = int(r, 2, 15);
      const kind = int(r, 0, lv === 4 ? 1 : 3);
      const [expr, ans] = ([
        [`${a} - ${a + b}`, -b],
        [`-${a} + ${b}`, b - a],
        [`-${a} - ${b}`, -a - b],
        [`-${a} × ${b}`, -a * b],
      ] as [string, number][])[kind];
      const wrong = [ans === 0 ? a + b : -ans, kind === 1 ? -(a + b) : ans - 2].map(String);
      return q('neg', [kind, a, b], `${expr} = ?`, `${expr} = ?`, ans, wrong[0] === wrong[1] ? [wrong[0], String(ans + 3)] : wrong);
    },
  },
  {
    id: 'power', min: 4, max: 6,
    make: (r, lv) => {
      const cube = lv > 4 && r() < 0.4, n = cube ? int(r, 2, 6) : int(r, 4, lv === 4 ? 12 : 20);
      const ans = cube ? n ** 3 : n * n;
      if (!cube && r() < 0.4) return q('power', ['r', n], `מה השורש הריבועי של ${ans}?`, `What is the square root of ${ans}?`, n, wrongNumbers(r, n, [n + 2, n - 1]));
      return q('power', [cube ? 3 : 2, n], `כמה זה ${n} ${cube ? 'בחזקת 3' : 'בריבוע'}?`, `What is ${n} ${cube ? 'cubed' : 'squared'}?`, ans, wrongNumbers(r, ans, [n * (cube ? 3 : 2), ans + n]));
    },
  },
  {
    id: 'speed', min: 4, max: 6,
    make: (r, lv) => {
      const v = int(r, 4, 18) * 5, h = int(r, 2, 6);
      const kind = lv === 4 ? 0 : int(r, 0, 2);
      if (kind === 0) return q('speed', [0, v, h], `מכונית נוסעת במהירות קבועה של ${v} קמ״ש במשך ${h} שעות. כמה קילומטרים היא עוברת?`, `A car drives at a steady ${v} km/h for ${h} hours. How many kilometers does it cover?`, v * h, wrongNumbers(r, v * h, [v + h, v * (h - 1)]));
      if (kind === 1) return q('speed', [1, v, h], `רכבת עברה ${v * h} קילומטרים ב-${h} שעות. מה המהירות הממוצעת שלה בקמ״ש?`, `A train covered ${v * h} km in ${h} hours. What was its average speed in km/h?`, v, wrongNumbers(r, v, [v + 10, v - 5]));
      return q('speed', [2, v, h], `כמה שעות ייקח לעבור ${v * h} קילומטרים במהירות ${v} קמ״ש?`, `How many hours does it take to cover ${v * h} km at ${v} km/h?`, h, wrongNumbers(r, h, [h + 1]));
    },
  },
  {
    id: 'prob', min: 4, max: 6,
    make: (r) => {
      let a = int(r, 2, 8), b = int(r, 2, 8);
      if (a === b) b += 1;
      const c = int(r, 1, 6), total = a + b + c;
      const red = (n: number, d: number) => `${n / gcd(n, d)}/${d / gcd(n, d)}`;
      const ans = red(a, total);
      const wrong = [red(b, total), red(a, b + c), red(1, total), red(a + 1, total)].filter((x, i, arr) => x !== ans && arr.indexOf(x) === i && !x.endsWith('/1')).slice(0, 2);
      return q('prob', [a, b, c], `בשקית יש ${a} כדורים אדומים, ${b} כחולים ו-${c} ירוקים. מוציאים כדור אחד בלי להסתכל. מה הסיכוי שהוא אדום?`, `A bag has ${a} red, ${b} blue and ${c} green balls. You take one without looking. What is the chance it is red?`, ans, wrong);
    },
  },
  {
    id: 'angle', min: 4, max: 5,
    make: (r) => {
      const a = int(r, 5, 16) * 5, b = int(r, 5, 16) * 5, ans = 180 - a - b;
      return q('angle', [a, b], `שתי זוויות במשולש הן ${a} ו-${b} מעלות. כמה מעלות בזווית השלישית?`, `Two angles of a triangle are ${a} and ${b} degrees. How many degrees is the third?`, ans, wrongNumbers(r, ans, [ans === a + b ? ans + 10 : a + b, ans + 10], 5));
    },
  },
  {
    id: 'triArea', min: 5, max: 6,
    make: (r) => {
      const b = int(r, 2, 10) * 2, h = int(r, 3, 15), ans = (b * h) / 2;
      return q('triArea', [b, h], `במשולש הבסיס הוא ${b} ס״מ והגובה אליו ${h} ס״מ. מה השטח בסמ״ר?`, `A triangle has a base of ${b} cm and a height of ${h} cm. What is its area in cm²?`, ans, wrongNumbers(r, ans, [b * h, b + h]));
    },
  },
  {
    id: 'lcm', min: 5, max: 6,
    make: (r) => {
      const a = int(r, 3, 12);
      let b = int(r, 4, 15);
      if (a === b) b += 1;
      const ans = (a * b) / gcd(a, b);
      return q('lcm', [a, b], `אוטובוס אחד יוצא כל ${a} דקות ואחר כל ${b} דקות. עכשיו שניהם יצאו יחד. בעוד כמה דקות ייצאו שוב יחד?`, `One bus leaves every ${a} minutes and another every ${b}. They just left together. In how many minutes will they next leave together?`, ans, wrongNumbers(r, ans, [ans === a * b ? a + b : a * b, ans * 2]));
    },
  },
  {
    id: 'pyth', min: 6, max: 6,
    make: (r) => {
      const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
      const k = int(r, 1, c > 15 ? 2 : 5);
      return q('pyth', [a * k, b * k], `במשולש ישר זווית הניצבים הם ${a * k} ו-${b * k}. מה אורך היתר?`, `A right triangle has legs ${a * k} and ${b * k}. How long is the hypotenuse?`, c * k, wrongNumbers(r, c * k, [(a + b) * k, c * k + 2]));
    },
  },
  {
    id: 'grow', min: 6, max: 6,
    make: (r) => {
      const base = int(r, 2, 12) * 100, p = pick(r, [10, 20, 50]);
      const one = base * (1 + p / 100), ans = Math.round(one * (1 + p / 100));
      return q('grow', [base, p], `לערוץ היו ${base} עוקבים. בכל חודש המספר גדל ב-${ltr(`${p}%`)}. כמה עוקבים יהיו אחרי חודשיים?`, `A channel had ${base} followers and grows ${p}% every month. How many followers after two months?`, ans, wrongNumbers(r, ans, [Math.round(base * (1 + (2 * p) / 100)), Math.round(one)]));
    },
  },
];

// ---- Age 5: pictures only, no subtraction ---------------------------------

const ICONS: { e: string; he: string; en: string }[] = [
  { e: '🍎', he: 'תפוחים', en: 'apples' }, { e: '🦄', he: 'חדי־קרן', en: 'unicorns' },
  { e: '🐶', he: 'כלבלבים', en: 'puppies' }, { e: '🐱', he: 'חתולים', en: 'kittens' },
  { e: '🌈', he: 'קשתות', en: 'rainbows' }, { e: '🎈', he: 'בלונים', en: 'balloons' },
  { e: '🍓', he: 'תותים', en: 'strawberries' }, { e: '🐸', he: 'צפרדעים', en: 'frogs' },
  { e: '🧁', he: 'קאפקייקס', en: 'cupcakes' }, { e: '🚗', he: 'מכוניות', en: 'cars' },
  { e: '🐰', he: 'ארנבים', en: 'bunnies' }, { e: '⭐', he: 'כוכבים', en: 'stars' },
  { e: '🐟', he: 'דגים', en: 'fish' }, { e: '🌸', he: 'פרחים', en: 'flowers' },
  { e: '🦋', he: 'פרפרים', en: 'butterflies' }, { e: '👑', he: 'כתרים', en: 'crowns' },
  { e: '🐢', he: 'צבים', en: 'turtles' }, { e: '🍪', he: 'עוגיות', en: 'cookies' },
  { e: '🐞', he: 'חיפושיות', en: 'ladybugs' }, { e: '🎁', he: 'מתנות', en: 'gifts' },
];
const rep = (e: string, n: number) => Array(n).fill(e).join('');
const top = (lv: number) => Math.min(10, 4 + lv);

export const youngTemplates: Template[] = [
  {
    id: 'yCount', min: 1, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS), n = int(r, lv < 3 ? 2 : 5, top(lv) + 2);
      return q('yCount', [i.e, n], `${rep(i.e, n)}\nכמה ${i.he} יש?`, `${rep(i.e, n)}\nHow many ${i.en}?`, n, wrongNumbers(r, n, []));
    },
  },
  {
    id: 'yAdd', min: 1, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS), a = int(r, 1, Math.min(6, 2 + lv)), b = int(r, 1, Math.min(6, 2 + lv));
      const s = `${rep(i.e, a)} + ${rep(i.e, b)} = ?`;
      return q('yAdd', [i.e, a, b], s, s, a + b, wrongNumbers(r, a + b, []));
    },
  },
  {
    id: 'yMix', min: 1, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS);
      let j = pick(r, ICONS);
      while (j.e === i.e) j = pick(r, ICONS);
      const a = int(r, 1, 1 + lv > 5 ? 5 : 1 + lv), b = int(r, 1, 4);
      return q('yMix', [i.e, a, j.e, b], `${rep(i.e, a)} ${rep(j.e, b)}\nכמה יש ביחד?`, `${rep(i.e, a)} ${rep(j.e, b)}\nHow many altogether?`, a + b, wrongNumbers(r, a + b, [a === a + b ? b : a]));
    },
  },
  {
    id: 'yGroup', min: 1, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS), gap = lv < 3 ? 2 : 1, a = int(r, 1, 3), more = r() < 0.6;
      const sizes = [a, a + gap, a + 2 * gap];
      const right = more ? sizes[2] : sizes[0];
      const rest = sizes.filter((s) => s !== right);
      return q('yGroup', [i.e, a, gap, more ? 1 : 0], `איפה יש ${more ? 'הכי הרבה' : 'הכי מעט'}?`, `Where are there the ${more ? 'most' : 'fewest'}?`, rep(i.e, right), rest.map((n) => rep(i.e, n)));
    },
  },
  {
    id: 'yNext', min: 1, max: 6,
    make: (r, lv) => {
      const a = int(r, 1, 2 + lv * 2), s = `${a}, ${a + 1}, ${a + 2}, ?`;
      return q('yNext', [a], `איזה מספר בא אחרי?\n${ltr(s)}`, `Which number comes next?\n${s}`, a + 3, wrongNumbers(r, a + 3, [a + 4, a]));
    },
  },
  {
    id: 'yOneMore', min: 1, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS), n = int(r, 1, top(lv));
      return q('yOneMore', [i.e, n], `${rep(i.e, n)}\nוהנה עוד: ${i.e}\nכמה יש עכשיו?`, `${rep(i.e, n)}\nOne more came: ${i.e}\nHow many now?`, n + 1, wrongNumbers(r, n + 1, [n]));
    },
  },
  {
    id: 'yMake', min: 2, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS), goal = lv < 4 ? 5 : 10, have = int(r, 1, goal - 1);
      return q('yMake', [i.e, goal, have], `${rep(i.e, have)}\nכמה צריך להוסיף כדי שיהיו ${goal}?`, `${rep(i.e, have)}\nHow many more to make ${goal}?`, goal - have, wrongNumbers(r, goal - have, [goal - have + 1]));
    },
  },
  {
    id: 'yMatch', min: 1, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS), n = int(r, 2, Math.min(8, 3 + lv));
      return q('yMatch', [i.e, n], `איפה יש ${n} ${i.he}?`, `Where are there ${n} ${i.en}?`, rep(i.e, n), [rep(i.e, n + 1), rep(i.e, n > 2 ? n - 1 : n + 2)]);
    },
  },
];

// ---- Age 5: Picture Puzzle -------------------------------------------------

const GROUPS: { he: string; en: string; items: string[] }[] = [
  { he: 'חיות', en: 'animals', items: ['🐶', '🐱', '🐰', '🐮', '🐷', '🦁', '🐸', '🐵'] },
  { he: 'פירות', en: 'fruit', items: ['🍎', '🍌', '🍓', '🍇', '🍊', '🍉', '🍐', '🍒'] },
  { he: 'כלי תחבורה', en: 'vehicles', items: ['🚗', '🚌', '🚲', '✈️', '🚂', '🚀', '🚁', '⛵'] },
  { he: 'בגדים', en: 'clothes', items: ['👕', '👖', '👗', '🧦', '🧥', '👟', '🧤', '🧣'] },
  { he: 'דברים מהשמיים', en: 'things in the sky', items: ['☀️', '🌙', '⭐', '☁️', '🌈'] },
];
const COLORS = [
  { he: 'אדום', en: 'red', c: '🔴', s: '🟥', h: '❤️' }, { he: 'כחול', en: 'blue', c: '🔵', s: '🟦', h: '💙' },
  { he: 'ירוק', en: 'green', c: '🟢', s: '🟩', h: '💚' }, { he: 'צהוב', en: 'yellow', c: '🟡', s: '🟨', h: '💛' },
  { he: 'סגול', en: 'purple', c: '🟣', s: '🟪', h: '💜' }, { he: 'כתום', en: 'orange', c: '🟠', s: '🟧', h: '🧡' },
];

function distinct<T>(r: Rng, arr: readonly T[], n: number): T[] {
  const pool = [...arr];
  return Array.from({ length: n }, () => pool.splice(Math.floor(r() * pool.length), 1)[0]);
}
const p = (tpl: string, sig: (string | number)[], he: string, en: string, answer: string, wrong: string[]) => ({ ...q(tpl, sig, he, en, answer, wrong), key: `p:${tpl}:${sig.join(',')}` });

function pattern(id: string, min: number, unit: number[], shown: number): Template {
  return {
    id, min, max: 6,
    make: (r) => {
      const icons = distinct(r, ICONS, 3).map((x) => x.e);
      const at = (i: number) => icons[unit[i % unit.length]];
      const row = Array.from({ length: shown }, (_, i) => at(i)).join(' ');
      const ans = at(shown);
      return p(id, [row], `${row} ❓\nמה בא אחר כך?`, `${row} ❓\nWhat comes next?`, ans, icons.filter((x) => x !== ans));
    },
  };
}

export const pictureTemplates: Template[] = [
  pattern('pAB', 1, [0, 1], 5),
  pattern('pAAB', 1, [0, 0, 1], 5),
  pattern('pABB', 2, [0, 1, 1], 5),
  pattern('pABC', 2, [0, 1, 2], 5),
  pattern('pABAC', 4, [0, 1, 0, 2], 7),
  {
    id: 'pOdd', min: 1, max: 6,
    make: (r) => {
      const [a, b] = distinct(r, GROUPS, 2);
      const same = distinct(r, a.items, 2), odd = pick(r, b.items);
      return p('pOdd', [...same, odd], `מי לא שייך לקבוצה?`, `Which one doesn't belong?`, odd, same);
    },
  },
  {
    id: 'pBelongs', min: 1, max: 6,
    make: (r) => {
      const [a, b, c] = distinct(r, GROUPS, 3);
      const row = distinct(r, a.items, 4), ans = row.pop()!;
      return p('pBelongs', [...row, ans], `${row.join(' ')}\nמי מצטרף לקבוצה הזאת?`, `${row.join(' ')}\nWho joins this group?`, ans, [pick(r, b.items), pick(r, c.items)]);
    },
  },
  {
    id: 'pColor', min: 1, max: 6,
    make: (r) => {
      const [a, b] = distinct(r, COLORS, 2);
      const [x, y] = distinct(r, [
        { k: 'c', he: 'העיגול', en: 'circle' }, { k: 's', he: 'הריבוע', en: 'square' }, { k: 'h', he: 'הלב', en: 'heart' },
      ] as const, 2);
      return p('pColor', [a.en, x.k, b.en, y.k], `איפה ${x.he} ה${a.he}?`, `Where is the ${a.en} ${x.en}?`, a[x.k], [b[x.k], a[y.k]]);
    },
  },
  {
    id: 'pNeed', min: 1, max: 6,
    make: (r, lv) => {
      const i = pick(r, ICONS), need = int(r, 3, Math.min(8, 4 + lv)), have = int(r, 1, need - 1), ans = need - have;
      return p('pNeed', [i.e, have, need], `${rep(i.e, have)}${rep('⬜', ans)}\nכמה ${i.e} צריך להוסיף?`, `${rep(i.e, have)}${rep('⬜', ans)}\nHow many more ${i.en} are needed?`, String(ans), wrongNumbers(r, ans, []));
    },
  },
];

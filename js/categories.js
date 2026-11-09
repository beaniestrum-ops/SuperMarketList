export const CATEGORIES = [
  { id: 'produce', emoji: '🥕' },
  { id: 'dairy', emoji: '🥛' },
  { id: 'meat', emoji: '🍗' },
  { id: 'bakery', emoji: '🥖' },
  { id: 'pantry', emoji: '🥫' },
  { id: 'frozen', emoji: '🧊' },
  { id: 'drinks', emoji: '🧃' },
  { id: 'household', emoji: '🧽' },
  { id: 'other', emoji: '🛍️' },
];

// Removes niqqud and quote marks so קוטג' and קוטג׳ compare equal, then
// collapses everything that is not a letter or digit into single spaces.
export function normalize(text) {
  return text
    .toLowerCase()
    .replace(/־/g, ' ')
    .replace(/[֑-ׇ]/g, '')
    .replace(/['"`׳״’”]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const WORDS = {
  produce: `
    עגבניה עגבנייה עגבניות עגבניית מלפפון מלפפונים בצל בצלים שום גזר גזרים חסה כרוב כרובית ברוקולי
    פלפל פלפלים תפוח תפוחים תפוז תפוזים בננה בננות לימון לימונים אבוקדו ענבים תות תותים אבטיח מלון
    אגס אגסים אפרסק אפרסקים שזיף שזיפים מנגו אננס רימון רימונים קלמנטינה קלמנטינות קישוא קישואים
    חציל חצילים דלעת בטטה בטטות תרד פטרוזיליה כוסברה נענע שמיר סלרי פטריות פטריה בצלצל צנון סלק
    פירות ירקות סלט תפוחי קיווי אשכולית אשכוליות גמבה
    apple apples banana tomato tomatoes potato potatoes onion carrot lettuce lemon lime avocado
    cucumber pepper fruit salad grape berry berries strawberry blueberry orange pear peach plum mango
    pineapple melon watermelon garlic ginger broccoli cauliflower spinach cabbage zucchini eggplant
    mushroom celery parsley cilantro mint dill kale squash pumpkin vegetable veggies
  `,
  dairy: `
    חלב גבינה גבינת גבינות קוטג יוגורט יוגורטים שמנת חמאה ביצה ביצים לבן לבנה מעדן מעדנים
    מוצרלה פרמזן צפתית בולגרית ריקוטה מרגרינה
    milk cheese yogurt yoghurt butter cream egg eggs mozzarella parmesan cheddar feta ricotta
  `,
  meat: `
    עוף בקר בשר סטייק פרגית פרגיות שניצל שניצלים כבש הודו קבב המבורגר נקניק נקניקיה נקניקיות
    קציצות דג דגים סלמון טונה אמנון דניס לברק בורי שרימפס פסטרמה כנפיים שוקיים
    chicken beef steak pork turkey salmon fish tuna lamb bacon sausage meat ham burger shrimp cod
  `,
  bakery: `
    לחם לחמים לחמניה לחמנייה לחמניות פיתה פיתות חלה חלות בגט עוגה עוגות עוגיות קרואסון בורקס טורטיה טורטיות
    bread bagel pita bun buns roll rolls cake croissant tortilla muffin baguette cookie cookies
  `,
  pantry: `
    אורז פסטה ספגטי קמח סוכר מלח שמן רוטב קטשופ מיונז חרדל טחינה חומוס דבש ריבה קורנפלקס דגני שיבולת
    קוסקוס בורגול עדשים שעועית קטניות תבלין תבלינים פפריקה כמון קפה תה שוקולד חטיף חטיפים במבה ביסלי
    תירס שימורים זיתים חמוצים אטריות מרק קוואקר אבקת שמרים אגוזים שקדים חומץ קרקרים צ'יפס פופקורן בייגלה
    rice pasta spaghetti noodles oil flour sugar salt sauce ketchup mayo mayonnaise mustard honey jam
    cereal oats beans lentils chickpeas spice coffee tea chocolate snack snacks chips crackers olives
    soup hummus tahini nuts almonds vinegar yeast
  `,
  frozen: `
    קפוא קפואה קפואים קפואות גלידה ארטיק פיצה
    frozen icecream pizza popsicle
  `,
  drinks: `
    מים מיץ סודה קולה יין בירה משקה משקאות שתיה שתייה שוקו ספרייט פפסי
    water juice soda cola wine beer drink lemonade
  `,
  household: `
    סבון נייר טואלט מגבונים מגבות אקונומיקה סקוטש ספוג שקיות אשפה שמפו מרכך מברשת משחת דאודורנט טיטולים
    חיתולים נוזל ניקוי אבקה קיסמים רדיד אלומיניום
    soap paper detergent bags sponge shampoo conditioner toothpaste toothbrush bleach diapers wipes
    foil napkins tissues trash deodorant
  `,
};

const PHRASES = [
  ['תפוח אדמה', 'produce'], ['תפוחי אדמה', 'produce'], ['בצל ירוק', 'produce'],
  ['חמאת בוטנים', 'pantry'], ['שמן זית', 'pantry'], ['דגני בוקר', 'pantry'],
  ['גלידה', 'frozen'], ['מים מינרליים', 'drinks'], ['נוזל כלים', 'household'],
  ['נייר טואלט', 'household'], ['משחת שיניים', 'household'],
  ['אבקת כביסה', 'household'], ['מי פה', 'household'], ['קרם לחות', 'household'],
  ['סודה לשתייה', 'pantry'], ['סודה לשתיה', 'pantry'], ['רסק עגבניות', 'pantry'],
  ['מלפפון חמוץ', 'pantry'], ['מלפפונים חמוצים', 'pantry'], ['פלפל שחור', 'pantry'],
  ['שניצל תירס', 'frozen'],
  ['peanut butter', 'pantry'], ['olive oil', 'pantry'], ['tomato sauce', 'pantry'],
  ['ice cream', 'frozen'], ['toilet paper', 'household'], ['paper towels', 'household'],
  ['orange juice', 'drinks'], ['cream cheese', 'dairy'], ['sour cream', 'dairy'],
].map(([phrase, id]) => [normalize(phrase), id]).sort((a, b) => b[0].length - a[0].length);

const LOOKUP = new Map();
for (const [id, words] of Object.entries(WORDS)) {
  for (const word of words.trim().split(/\s+/)) {
    const key = normalize(word);
    if (!LOOKUP.has(key)) LOOKUP.set(key, id);
  }
}

function lookup(token) {
  return LOOKUP.get(token)
    || (token.endsWith('es') && LOOKUP.get(token.slice(0, -2)))
    || (token.endsWith('s') && LOOKUP.get(token.slice(0, -1)))
    || null;
}

export function guessCategory(name) {
  const normalized = normalize(name);
  const padded = ` ${normalized} `;
  for (const [phrase, id] of PHRASES) {
    if (padded.includes(` ${phrase} `)) return id;
  }
  const tokens = normalized.split(' ').filter(Boolean);
  if (tokens.some((token) => LOOKUP.get(token) === 'frozen' && /קפו|frozen/.test(token))) return 'frozen';

  // The main noun comes first in Hebrew (מיץ תפוזים) and last in English (orange juice).
  const ordered = /[֐-׿]/.test(normalized) ? tokens : [...tokens].reverse();
  for (const token of ordered) {
    const id = lookup(token);
    if (id) return id;
  }
  return 'other';
}

// "עגבניות 6" becomes a name and an amount; "חלב 3%" stays a name.
export function splitTrailingAmount(text) {
  const match = text.match(/^(.*\S)\s+(\d+(?:[.,]\d+)?)$/);
  return match ? { name: match[1], qty: cleanAmount(match[2]) } : { name: text, qty: '' };
}

export function cleanAmount(text) {
  const [whole, ...decimals] = text.replace(/,/g, '.').replace(/[^\d.]/g, '').split('.');
  return (decimals.length ? `${whole}.${decimals.join('')}` : whole).slice(0, 5);
}

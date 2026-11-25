const STRINGS = {
  he: {
    title: 'רשימת קניות',
    addPlaceholder: 'מה צריך לקנות?',
    amount: 'כמות',
    add: 'הוספה',
    emptyName: 'קודם כתבו שם מוצר',
    alreadyOnList: (name) => `${name} כבר ברשימה`,
    emptyTitle: 'הרשימה ריקה',
    emptyBody: 'הוסיפו את המוצר הראשון למעלה.',
    noItems: 'אין פריטים עדיין',
    progress: (done, total) => `${done} מתוך ${total} בעגלה`,
    allDone: (total) => (total === 1 ? 'הפריט בעגלה' : `כל ${total} הפריטים בעגלה`),
    left: (n) => (n === 1 ? 'נשאר 1' : `נשארו ${n}`),
    allInCart: 'הכול בעגלה',
    synced: 'מסונכרן',
    syncing: 'מסנכרן…',
    offline: 'אין חיבור',
    clear: (n) => `הסרת הפריטים שסומנו (${n})`,
    cleared: (n) => (n === 1 ? 'פריט אחד הוסר' : `הוסרו ${n} פריטים`),
    deleted: (name) => `נמחק: ${name}`,
    undo: 'ביטול',
    editItem: 'עריכת פריט',
    edit: (name) => `עריכת ${name}`,
    amountOf: (name) => `כמות של ${name}`,
    itemName: 'שם המוצר',
    category: 'קטגוריה',
    delete: 'מחיקה',
    cancel: 'סגירה',
    save: 'שמירה',
    welcomeBody: 'רשימה אחת לכל הבית. יוצרים רשימה חדשה, או מצטרפים לרשימה קיימת עם קוד.',
    createList: 'יצירת רשימה חדשה',
    or: 'או',
    joinLabel: 'יש לכם קוד? הזינו אותו כאן',
    joinList: 'הצטרפות לרשימה',
    codeInvalid: 'הקוד צריך להכיל 10 תווים',
    codeNotFound: 'לא מצאנו רשימה עם הקוד הזה. בדקו אותו ונסו שוב.',
    codeOffline: 'צריך חיבור לאינטרנט כדי להצטרף. נסו שוב.',
    share: 'שיתוף',
    shareTitle: 'שיתוף הרשימה',
    shareBody: 'שלחו את הקוד למי שעושה איתכם קניות. הם פותחים את האפליקציה, בוחרים "הצטרפות לרשימה" ומזינים אותו.',
    shareCopy: 'העתקה',
    shareSend: 'שליחה',
    copied: 'הקוד הועתק',
    shareMessage: (url, code) => `הצטרפו לרשימת הקניות שלנו: פתחו את ${url} והזינו את הקוד ${code}`,
    compare: (name) => `השוואת מחירים של ${name}`,
    compareHebrewOnly: 'השוואת מחירים עובדת רק עם שמות מוצרים בעברית',
    cityTitle: 'באיזה אזור אתם קונים?',
    cityBody: 'כתבו את שם העיר. השוואת המחירים תיפתח באתר CHP, עם הסופרים באזור הזה.',
    cityPlaceholder: 'למשל: ירושלים',
    cityEmpty: 'קודם כתבו שם של עיר',
    cityHebrew: 'כתבו את שם העיר בעברית',
    cityCompare: 'השוואת מחירים',
    cityLine: (city) => `אזור להשוואת מחירים: ${city}`,
    cityNone: 'עוד לא נבחר אזור להשוואת מחירים',
    cityChange: 'שינוי',
    citySave: 'שמירה',
    leaveList: 'יציאה מהרשימה',
    leaveConfirm: 'לצאת מהרשימה במכשיר הזה? אפשר לחזור רק עם הקוד שלה. אם הוא לא שמור באף מכשיר אחר, הרשימה תאבד.',
    saveError: 'השינוי לא נשמר. נסו שוב.',
    loadError: 'הרשימה לא נטענה. בדקו את החיבור ונסו שוב.',
    demoNote: 'תצוגה מקדימה: אפשר לנסות הכול. הרשימה הזו לדוגמה ונשמרת רק במכשיר שלך.',
    samples: [
      ['עגבניות', '6'], ['תפוחי עץ', '4'], ['חלב', '2'], ['ביצים', '', true], ['גבינה צהובה', ''],
      ['חזה עוף', '1.5'], ['פיתות', '10', true], ['אורז', ''], ['מיץ תפוזים', '1'],
    ],
    switchLang: 'EN',
    switchLangLabel: 'מעבר לאנגלית',
    categories: {
      produce: 'ירקות ופירות',
      dairy: 'חלב וביצים',
      meat: 'בשר ודגים',
      bakery: 'לחם ומאפים',
      pantry: 'מזווה',
      frozen: 'קפואים',
      drinks: 'משקאות',
      household: 'ניקיון ובית',
      other: 'שונות',
    },
  },
  en: {
    title: 'Grocery list',
    addPlaceholder: 'What do we need?',
    amount: 'Qty',
    add: 'Add',
    emptyName: 'Enter an item name first',
    alreadyOnList: (name) => `${name} is already on the list`,
    emptyTitle: 'Your list is empty',
    emptyBody: 'Add your first item above.',
    noItems: 'No items yet',
    progress: (done, total) => `${done} of ${total} in the cart`,
    allDone: (total) => (total === 1 ? 'The item is in the cart' : `All ${total} items in the cart`),
    left: (n) => `${n} left`,
    allInCart: 'All in cart',
    synced: 'Synced',
    syncing: 'Syncing…',
    offline: 'Offline',
    clear: (n) => `Clear checked items (${n})`,
    cleared: (n) => (n === 1 ? 'Cleared 1 item' : `Cleared ${n} items`),
    deleted: (name) => `${name} deleted`,
    undo: 'Undo',
    editItem: 'Edit item',
    edit: (name) => `Edit ${name}`,
    amountOf: (name) => `Amount of ${name}`,
    itemName: 'Item name',
    category: 'Category',
    delete: 'Delete',
    cancel: 'Close',
    save: 'Save',
    welcomeBody: 'One list for your whole home. Create a new list, or join one with a code.',
    createList: 'Create a new list',
    or: 'or',
    joinLabel: 'Have a code? Enter it here',
    joinList: 'Join a list',
    codeInvalid: 'The code should have 10 characters',
    codeNotFound: "We couldn't find a list with that code. Check it and try again.",
    codeOffline: 'You need an internet connection to join. Try again.',
    share: 'Share',
    shareTitle: 'Share this list',
    shareBody: 'Send this code to whoever shops with you. They open the app, choose "Join a list," and enter it.',
    shareCopy: 'Copy',
    shareSend: 'Send',
    copied: 'Code copied',
    shareMessage: (url, code) => `Join our grocery list: open ${url} and enter the code ${code}`,
    compare: (name) => `Compare prices for ${name}`,
    compareHebrewOnly: 'Price comparison only works with Hebrew item names',
    cityTitle: 'Where do you shop?',
    cityBody: 'Enter your city. Prices open on the CHP comparison site, for supermarkets in that area.',
    cityPlaceholder: 'City in Hebrew, e.g. ירושלים',
    cityEmpty: 'Enter a city first',
    cityHebrew: 'Enter the city name in Hebrew',
    cityCompare: 'Compare prices',
    cityLine: (city) => `Price comparison area: ${city}`,
    cityNone: 'No price comparison area yet',
    cityChange: 'Change',
    citySave: 'Save',
    leaveList: 'Leave this list',
    leaveConfirm: "Leave this list on this device? You can only come back with its code. If no other device has it, the list will be lost.",
    saveError: "That change didn't save. Try again.",
    loadError: "The list didn't load. Check your connection and try again.",
    demoNote: 'Preview: try anything you like. This is a sample list and it stays on your device.',
    samples: [
      ['Tomatoes', '6'], ['Apples', '4'], ['Milk', '2'], ['Eggs', '', true], ['Cheddar cheese', ''],
      ['Chicken breast', '1.5'], ['Pita', '10', true], ['Rice', ''], ['Orange juice', '1'],
    ],
    switchLang: 'עב',
    switchLangLabel: 'עברית',
    categories: {
      produce: 'Produce',
      dairy: 'Dairy and eggs',
      meat: 'Meat and fish',
      bakery: 'Bakery',
      pantry: 'Pantry',
      frozen: 'Frozen',
      drinks: 'Drinks',
      household: 'Household',
      other: 'Other',
    },
  },
};

const KEY = 'grocery.lang';

function readSaved() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

let lang = readSaved() === 'en' ? 'en' : 'he';

export function t(key, ...args) {
  const value = STRINGS[lang][key];
  return typeof value === 'function' ? value(...args) : value;
}

export function categoryName(id) {
  return STRINGS[lang].categories[id];
}

export function applyLanguage() {
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = t('title');
  document.querySelectorAll('[data-t]').forEach((el) => {
    el.textContent = t(el.dataset.t);
  });
}

export function toggleLanguage() {
  lang = lang === 'he' ? 'en' : 'he';
  try { localStorage.setItem(KEY, lang); } catch { /* the choice just won't persist */ }
  applyLanguage();
}

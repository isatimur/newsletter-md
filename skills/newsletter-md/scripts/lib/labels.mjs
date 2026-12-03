// Fixed words the engine prints: headings and buttons the user does not write.
// A document can override any of them with its "labels" object.

const TABLE = {
  en: { events: "What's on", page: 'Page', of: 'of', readMore: 'Read more', viewInBrowser: 'View in your browser', unsubscribe: 'Unsubscribe' },
  pt: { events: 'Agenda', page: 'Página', of: 'de', readMore: 'Ler mais', viewInBrowser: 'Ver no navegador', unsubscribe: 'Cancelar subscrição' },
  es: { events: 'Agenda', page: 'Página', of: 'de', readMore: 'Leer más', viewInBrowser: 'Ver en el navegador', unsubscribe: 'Darse de baja' },
  fr: { events: 'Agenda', page: 'Page', of: 'sur', readMore: 'Lire la suite', viewInBrowser: 'Voir dans le navigateur', unsubscribe: 'Se désabonner' },
  de: { events: 'Termine', page: 'Seite', of: 'von', readMore: 'Weiterlesen', viewInBrowser: 'Im Browser ansehen', unsubscribe: 'Abbestellen' },
  ar: { events: 'المواعيد', page: 'صفحة', of: 'من', readMore: 'اقرأ المزيد', viewInBrowser: 'افتح في المتصفح', unsubscribe: 'إلغاء الاشتراك' },
  he: { events: 'אירועים', page: 'עמוד', of: 'מתוך', readMore: 'להמשך הקריאה', viewInBrowser: 'פתיחה בדפדפן', unsubscribe: 'הסרה מהרשימה' },
};

export const LABEL_KEYS = Object.keys(TABLE.en);

/** Labels for a document: the language table, then the document's own overrides. */
export function labelsFor(doc) {
  const base = TABLE[String(doc.lang || 'en').toLowerCase().split('-')[0]] || TABLE.en;
  const own = doc.labels && typeof doc.labels === 'object' ? doc.labels : {};
  const out = { ...base };
  for (const k of LABEL_KEYS) if (typeof own[k] === 'string' && own[k].trim()) out[k] = own[k];
  return out;
}

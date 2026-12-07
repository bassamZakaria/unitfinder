import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Locale = "en" | "ar";

const messages = {
  en: {
    title: "UnitFinder",
    tagline: "Find your next home across our projects",
    allProjects: "All projects",
    anyType: "Any type",
    minBedrooms: "Min. bedrooms",
    maxPrice: "Max. price (EGP)",
    sort: "Sort",
    price_asc: "Price: low to high",
    price_desc: "Price: high to low",
    area_desc: "Largest first",
    newest_delivery: "Earliest delivery",
    availableOnly: "Available only",
    results: (n: number) => `${n} units`,
    bedrooms: (n: number) => `${n} bd`,
    delivery: (y: number) => `Delivery ${y}`,
    from: "from",
    available: "Available",
    reserved: "Reserved",
    sold: "Sold",
    apartment: "Apartment",
    duplex: "Duplex",
    townhouse: "Townhouse",
    villa: "Villa",
    interested: "I'm interested",
    name: "Full name",
    phone: "Phone",
    email: "Email (optional)",
    send: "Send",
    cancel: "Cancel",
    sent: "Thanks! Our sales team will call you soon.",
    alreadySent: "You already registered for this unit; we'll be in touch.",
    prev: "Previous",
    next: "Next",
    page: (p: number, of: number) => `Page ${p} of ${of}`,
    loading: "Loading…",
    error: "Couldn't load units. Is the API running?",
    empty: "No units match these filters.",
    language: "العربية",
  },
  ar: {
    title: "يونت فايندر",
    tagline: "اعثر على بيتك القادم في مشروعاتنا",
    allProjects: "كل المشروعات",
    anyType: "أي نوع",
    minBedrooms: "أقل عدد غرف",
    maxPrice: "أقصى سعر (جنيه)",
    sort: "ترتيب",
    price_asc: "السعر: من الأقل",
    price_desc: "السعر: من الأعلى",
    area_desc: "الأكبر مساحة",
    newest_delivery: "الأقرب استلامًا",
    availableOnly: "المتاح فقط",
    results: (n: number) => `${n} وحدة`,
    bedrooms: (n: number) => `${n} غرف`,
    delivery: (y: number) => `استلام ${y}`,
    from: "من",
    available: "متاح",
    reserved: "محجوز",
    sold: "مباع",
    apartment: "شقة",
    duplex: "دوبلكس",
    townhouse: "تاون هاوس",
    villa: "فيلا",
    interested: "مهتم بالوحدة",
    name: "الاسم بالكامل",
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني (اختياري)",
    send: "إرسال",
    cancel: "إلغاء",
    sent: "شكرًا! سيتواصل معك فريق المبيعات قريبًا.",
    alreadySent: "سجلت اهتمامك بهذه الوحدة من قبل، وسنتواصل معك.",
    prev: "السابق",
    next: "التالي",
    page: (p: number, of: number) => `صفحة ${p} من ${of}`,
    loading: "جارٍ التحميل…",
    error: "تعذر تحميل الوحدات. هل الخادم يعمل؟",
    empty: "لا توجد وحدات مطابقة.",
    language: "English",
  },
} as const;

export type Messages = (typeof messages)["en"];

type I18n = {
  locale: Locale;
  t: Messages;
  toggle: () => void;
  formatPrice: (egp: number) => string;
};

const I18nContext = createContext<I18n | null>(null);

export const I18nProvider = ({ children, initial = "en" }: { children: ReactNode; initial?: Locale }) => {
  const [locale, setLocale] = useState<Locale>(initial);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const value = useMemo<I18n>(() => {
    const fmt = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    });
    return {
      locale,
      t: messages[locale] as Messages,
      toggle: () => setLocale((l) => (l === "en" ? "ar" : "en")),
      formatPrice: (egp) => fmt.format(egp),
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18n => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
};

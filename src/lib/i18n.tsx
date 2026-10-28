import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { useRouterState } from "@tanstack/react-router";
import { esPhrases } from "./translations/es.generated";
import { extraPhrases, dynamicRegexRules } from "./translations/custom";

export type Language = "en" | "es";

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  label: string;
  flagCode: string;
  sublabel: string;
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    label: "English",
    flagCode: "US",
    sublabel: "Default (US)",
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    label: "Español",
    flagCode: "ES",
    sublabel: "Spanish",
  },
];

const STORAGE_KEY = "m3_language";

/* ── Pre-compiled Instant Keyed Translations for Header, Navigation & Core CTAs ── */
export const translations: Record<Language, Record<string, string>> = {
  en: {
    // Top Bar
    "topbar.location": "Houston, TX Rentals",
    "topbar.payment": "Cash • Zelle • Cash App",
    "topbar.options": "47+ Local Rental Options",
    "topbar.hours": "Mon–Sat: 7:00 AM – 7:00 PM",
    "topbar.call": "Call Direct",

    // Nav
    "nav.home": "Home",
    "nav.about": "About",
    "nav.equipment": "Equipment",
    "nav.sell": "Sell",
    "nav.howItWorks": "How It Works",
    "nav.whyM3": "Why M3",
    "nav.blog": "Blog",
    "nav.contact": "Contact",

    // Header Submenu
    "submenu.inventory": "Houston Equipment Inventory",
    "submenu.exploreAll": "Explore All 47+ Equipment",
    "submenu.needEquipment": "Need Equipment or an Operator Today?",
    "submenu.dispatch": "Houston dispatch • Cash, Zelle, Cash App & Cards accepted",
    "submenu.callNow": "Call Now",

    // Header CTAs
    "cta.contact": "Contact",
    "cta.call": "Call",
    "cta.searchPlaceholder": "Search equipment, trucks, guides...",
    "cta.rentOnline": "Rent Equipment Online",
    "cta.searchFleet": "Search equipment",
    "cta.viewCart": "View rental cart",
    "cta.language": "Language",
    "cta.yard": "Houston Yard: 11732 S Wilcrest Dr, Houston, TX 77099",
    "cta.paymentAccepted": "Cash • Zelle • Cash App • Stripe Accepted",

    // Equipment Categories
    "cat.pickups": "Work Trucks & Pickups",
    "cat.pickupsDesc": "Half-ton to 1-ton crew cabs & heavy-duty haulers",
    "cat.trailers": "Hauling & Dump Trailers",
    "cat.trailersDesc": "Heavy equipment, utility, cargo & hydraulic dump trailers",
    "cat.construction": "Heavy Construction",
    "cat.constructionDesc": "Backhoe loaders, excavators & earthmoving machinery",
    "cat.operator": "Operator Included",
    "cat.operatorDesc": "Machinery provided with certified, skilled operators",
    "cat.vehicles": "Vehicles & Transport",
    "cat.vehiclesDesc": "Sedans, SUVs & passenger shuttle transportation",
    "cat.specialty": "Specialty & Utilities",
    "cat.specialtyDesc": "Bucket trucks, mobile LED trailers & utility gear",

    // Category Badges
    "badge.popular": "Popular",
    "badge.highDemand": "High Demand",
    "badge.heavyDuty": "Heavy-Duty",
    "badge.turnkey": "Turnkey",
    "badge.available": "Available",
    "badge.specialized": "Specialized",
  },
  es: {
    // Top Bar
    "topbar.location": "Rentas en Houston, TX",
    "topbar.payment": "Efectivo • Zelle • Cash App",
    "topbar.options": "Más de 47 Opciones de Renta Local",
    "topbar.hours": "Lun–Sáb: 7:00 AM – 7:00 PM",
    "topbar.call": "Llamar Directo",

    // Nav
    "nav.home": "Inicio",
    "nav.about": "Nosotros",
    "nav.equipment": "Equipos",
    "nav.sell": "Vender",
    "nav.howItWorks": "Cómo Funciona",
    "nav.whyM3": "¿Por Qué M3?",
    "nav.blog": "Blog",
    "nav.contact": "Contacto",

    // Header Submenu
    "submenu.inventory": "Inventario de Equipos en Houston",
    "submenu.exploreAll": "Ver los 47+ Equipos",
    "submenu.needEquipment": "¿Necesita Equipo u Operador Hoy?",
    "submenu.dispatch": "Despacho en Houston • Efectivo, Zelle, Cash App y Tarjetas",
    "submenu.callNow": "Llamar Ahora",

    // Header CTAs
    "cta.contact": "Contacto",
    "cta.call": "Llamar",
    "cta.searchPlaceholder": "Buscar equipos, camiones, guías...",
    "cta.rentOnline": "Rentar Equipos en Línea",
    "cta.searchFleet": "Buscar equipo",
    "cta.viewCart": "Ver carrito de renta",
    "cta.language": "Idioma",
    "cta.yard": "Patio en Houston: 11732 S Wilcrest Dr, Houston, TX 77099",
    "cta.paymentAccepted": "Efectivo • Zelle • Cash App • Stripe Aceptados",

    // Equipment Categories
    "cat.pickups": "Camionetas y Camiones de Trabajo",
    "cat.pickupsDesc": "Cabinas dobles de 1/2 a 1 tonelada y transporte pesado",
    "cat.trailers": "Remolques de Carga y Volteo",
    "cat.trailersDesc": "Remolques de equipo pesado, utilitarios, de carga y volteo hidráulico",
    "cat.construction": "Construcción Pesada",
    "cat.constructionDesc": "Retroexcavadoras, excavadoras y maquinaria de movimiento de tierra",
    "cat.operator": "Operador Incluido",
    "cat.operatorDesc": "Maquinaria suministrada con operadores certificados y capacitados",
    "cat.vehicles": "Vehículos y Transporte",
    "cat.vehiclesDesc": "Sedanes, SUVs y transporte de pasajeros en autobús",
    "cat.specialty": "Especialidades y Servicios Públicos",
    "cat.specialtyDesc": "Camiones con canastilla, remolques LED móviles y equipo utilitario",

    // Category Badges
    "badge.popular": "Popular",
    "badge.highDemand": "Alta Demanda",
    "badge.heavyDuty": "Trabajo Pesado",
    "badge.turnkey": "Llave en Mano",
    "badge.available": "Disponible",
    "badge.specialized": "Especializado",
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
  isSpanish: boolean;
  languages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (_k, fallback) => fallback || "",
  isSpanish: false,
  languages: LANGUAGES,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

/**
 * Normalizes text for dictionary matching (collapses multiple whitespace into a single space).
 */
function normalizeForLookup(str: string): string {
  return str.replace(/\s+/g, " ").trim();
}

/**
 * Translates a single trimmed string into Spanish using:
 * 1. Generated exact phrases dictionary (1,620+ entries)
 * 2. Curated extra phrases
 * 3. Dynamic regex rules
 */
export function translateToSpanish(text: string): string | null {
  if (!text) return null;
  const normalized = normalizeForLookup(text);
  if (!normalized) return null;

  // Exact phrase check
  if (esPhrases[normalized]) {
    return esPhrases[normalized];
  }
  if (extraPhrases[normalized]) {
    return extraPhrases[normalized];
  }

  // Case-insensitive check if capitalized
  const lower = normalized.toLowerCase();
  if (esPhrases[lower]) {
    return esPhrases[lower];
  }

  // Dynamic regex rules
  for (const rule of dynamicRegexRules) {
    const match = normalized.match(rule.pattern);
    if (match) {
      return rule.replace(match);
    }
  }

  return null;
}

/**
 * Elements to skip during DOM traversal
 */
function shouldSkipElement(el: Element | null): boolean {
  if (!el) return false;
  if (el.getAttribute("translate") === "no" || el.classList.contains("notranslate")) {
    return true;
  }
  const tag = el.tagName;
  if (
    tag === "SCRIPT" ||
    tag === "STYLE" ||
    tag === "NOSCRIPT" ||
    tag === "CODE" ||
    tag === "PRE" ||
    tag === "SVG"
  ) {
    return true;
  }
  return shouldSkipElement(el.parentElement);
}

const ATTR_NAMES = ["placeholder", "title", "aria-label", "alt"] as const;

// Types for DOM expando tracking
interface TrackedTextNode extends Text {
  __m3_orig?: string | undefined;
  __m3_trans?: string | undefined;
}

interface TrackedElement extends Element {
  __m3_orig_attrs?: Record<string, string> | undefined;
}

/**
 * Translates a single DOM Text node, preserving leading and trailing spaces.
 */
function translateTextNode(node: TrackedTextNode): void {
  if (!node.nodeValue) return;
  if (node.parentElement && shouldSkipElement(node.parentElement)) return;

  const raw = node.nodeValue;

  // If already at the translated value, nothing to do
  if (node.__m3_trans && raw === node.__m3_trans) return;

  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const trailing = raw.match(/\s*$/)?.[0] ?? "";
  const trimmed = raw.trim();
  if (!trimmed) return;

  const translated = translateToSpanish(trimmed);
  if (translated && translated !== trimmed) {
    if (node.__m3_orig === undefined) {
      node.__m3_orig = raw;
    }
    const finalValue = leading + translated + trailing;
    node.__m3_trans = finalValue;
    node.nodeValue = finalValue;
  }
}

/**
 * Restores a DOM Text node to its original English text.
 */
function restoreTextNode(node: TrackedTextNode): void {
  if (node.__m3_orig !== undefined) {
    node.nodeValue = node.__m3_orig;
    delete node.__m3_orig;
    delete node.__m3_trans;
  }
}

/**
 * Translates standard attributes on an element.
 */
function translateElementAttrs(el: TrackedElement): void {
  if (shouldSkipElement(el)) return;

  for (const attr of ATTR_NAMES) {
    const val = el.getAttribute(attr);
    if (!val) continue;

    const trimmed = val.trim();
    if (!trimmed) continue;

    const translated = translateToSpanish(trimmed);
    if (translated && translated !== trimmed) {
      if (!el.__m3_orig_attrs) {
        el.__m3_orig_attrs = {};
      }
      if (el.__m3_orig_attrs[attr] === undefined) {
        el.__m3_orig_attrs[attr] = val;
      }
      el.setAttribute(attr, translated);
    }
  }
}

/**
 * Restores original attributes on an element.
 */
function restoreElementAttrs(el: TrackedElement): void {
  if (el.__m3_orig_attrs) {
    for (const [attr, val] of Object.entries(el.__m3_orig_attrs)) {
      el.setAttribute(attr, val);
    }
    delete el.__m3_orig_attrs;
  }
}

/**
 * Recursively translates an entire DOM subtree to Spanish.
 */
function translateSubtree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as TrackedTextNode);
    return;
  }

  if (root.nodeType === Node.ELEMENT_NODE) {
    const el = root as TrackedElement;
    if (shouldSkipElement(el)) return;

    translateElementAttrs(el);

    for (let child = el.firstChild; child; child = child.nextSibling) {
      translateSubtree(child);
    }
  }
}

/**
 * Recursively restores an entire DOM subtree to English.
 */
function restoreSubtree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    restoreTextNode(root as TrackedTextNode);
    return;
  }

  if (root.nodeType === Node.ELEMENT_NODE) {
    const el = root as TrackedElement;
    restoreElementAttrs(el);

    for (let child = el.firstChild; child; child = child.nextSibling) {
      restoreSubtree(child);
    }
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const observerRef = useRef<MutationObserver | null>(null);
  const isTranslatingRef = useRef<boolean>(false);
  const origTitleRef = useRef<string | null>(null);

  // Initialize language from localStorage on client mount (Default is "en")
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
      if (stored === "es" || stored === "en") {
        setLanguageState(stored);
      }
    } catch {
      // Ignore localStorage access errors
    }
  }, []);

  // Update document language & handle translation lifecycle
  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    document.documentElement.lang = language;

    if (language === "es") {
      // 1. Initial full body translation
      isTranslatingRef.current = true;
      try {
        translateSubtree(document.body);
        if (document.title) {
          if (origTitleRef.current === null) {
            origTitleRef.current = document.title;
          }
          const transTitle = translateToSpanish(document.title);
          if (transTitle) document.title = transTitle;
        }
      } finally {
        isTranslatingRef.current = false;
      }

      // 2. Setup MutationObserver to continuously catch React re-renders and route navigation
      if (!observerRef.current) {
        observerRef.current = new MutationObserver((mutations) => {
          if (isTranslatingRef.current) return;
          isTranslatingRef.current = true;
          try {
            for (const mutation of mutations) {
              if (mutation.type === "characterData" && mutation.target) {
                translateTextNode(mutation.target as TrackedTextNode);
              } else if (mutation.type === "childList") {
                for (let i = 0; i < mutation.addedNodes.length; i++) {
                  const node = mutation.addedNodes[i];
                  if (node) translateSubtree(node);
                }
              } else if (mutation.type === "attributes" && mutation.target instanceof Element) {
                translateElementAttrs(mutation.target as TrackedElement);
              }
            }
          } finally {
            isTranslatingRef.current = false;
          }
        });

        observerRef.current.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
          attributeFilter: ["placeholder", "title", "aria-label", "alt"],
        });
      }
    } else {
      // Reverting to English
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }

      restoreSubtree(document.body);
      if (origTitleRef.current !== null) {
        document.title = origTitleRef.current;
        origTitleRef.current = null;
      }
    }

    return undefined;
  }, [language]);

  // Synchronize route transitions when in Spanish mode
  useEffect(() => {
    if (language === "es" && typeof document !== "undefined") {
      const timer = setTimeout(() => {
        isTranslatingRef.current = true;
        try {
          translateSubtree(document.body);
          if (document.title) {
            const transTitle = translateToSpanish(document.title);
            if (transTitle) document.title = transTitle;
          }
        } finally {
          isTranslatingRef.current = false;
        }
      }, 50);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [pathname, language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
  }, []);

  // Instant dictionary translation helper
  const t = useCallback(
    (key: string, fallback?: string): string => {
      if (language === "en") {
        return fallback !== undefined ? fallback : key;
      }
      // Built-in header/category translation dictionary
      if (translations.es[key]) return translations.es[key];
      // Full site generated phrases
      if (esPhrases[key]) return esPhrases[key];
      if (fallback && esPhrases[fallback]) return esPhrases[fallback];
      // Extra custom phrases
      if (extraPhrases[key]) return extraPhrases[key];
      if (fallback && extraPhrases[fallback]) return extraPhrases[fallback];
      // Regex rules
      if (fallback) {
        const trans = translateToSpanish(fallback);
        if (trans) return trans;
      }
      return fallback !== undefined ? fallback : key;
    },
    [language],
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isSpanish: language === "es",
        languages: LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

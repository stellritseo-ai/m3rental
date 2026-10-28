/**
 * Curated Spanish phrases and dynamic regex translation rules for M3 Rental.
 * Supplements the generated phrase dictionary for short words, numbers, pricing,
 * units, dates, and dynamic template expressions.
 */

export const extraPhrases: Record<string, string> = {
  // Navigation & Core Labels
  "Home": "Inicio",
  "About": "Nosotros",
  "About M3 Rental": "Sobre M3 Rental",
  "Equipment": "Equipos",
  "All Equipment": "Todo el Equipo",
  "Full Fleet": "Flota Completa",
  "Sell": "Vender",
  "Why M3": "Por Qué M3",
  "Why Choose M3": "Por Qué Elegir M3",
  "How It Works": "Cómo Funciona",
  "Blog": "Blog",
  "Blog & Guides": "Blog y Guías",
  "Contact": "Contacto",
  "Contact & Yard": "Contacto y Patio",
  "Rental FAQ": "Preguntas Frecuentes",
  "Contractor Reviews": "Opiniones de Contratistas",

  // Action Buttons & General UI
  "Close": "Cerrar",
  "Close menu": "Cerrar menú",
  "Open menu": "Abrir menú",
  "Back": "Volver",
  "Back to Top": "Volver Arriba",
  "Back to Complete Fleet": "Volver a la Flota Completa",
  "Back to Blog": "Volver al Blog",
  "Next": "Siguiente",
  "Previous": "Anterior",
  "Loading...": "Cargando...",
  "Loading": "Cargando",
  "Submit": "Enviar",
  "Cancel": "Cancelar",
  "Confirm": "Confirmar",
  "Clear": "Limpiar",
  "Clear All": "Limpiar Todo",
  "Clear All Items": "Limpiar Todos los Artículos",
  "Search": "Buscar",
  "Search fleet and equipment": "Buscar flota y equipo",
  "Search equipment": "Buscar equipo",
  "View rental cart": "Ver carrito de renta",
  "View Cart": "Ver Carrito",
  "Rent Online": "Rentar en Línea",
  "Rent Equipment Online": "Rentar Equipo en Línea",
  "Rent Equipment": "Rentar Equipo",
  "Request Rental": "Solicitar Renta",
  "Request Quote": "Solicitar Cotización",
  "Request Custom Quote": "Solicitar Cotización Personalizada",
  "Request Online Quote": "Solicitar Cotización en Línea",
  "Call Now": "Llamar Ahora",
  "Call Yard Now": "Llamar al Patio Ahora",
  "Call Yard": "Llamar al Patio",
  "Direct Yard Dispatch": "Despacho Directo del Patio",
  "Share": "Compartir",
  "Copy Link": "Copiar Enlace",
  "Link Copied": "Enlace Copiado",

  // Units, Quantities & Status
  "Units": "Unidades",
  "units": "unidades",
  "Ready Today": "Listo Hoy",
  "Available Today": "Disponible Hoy",
  "Available": "Disponible",
  "Reserved": "Reservado",
  "In Stock": "En Existencia",
  "Popular": "Popular",
  "Local": "Local",
  "High Demand": "Alta Demanda",
  "Heavy-Duty": "Trabajo Pesado",
  "Turnkey": "Llave en Mano",
  "Specialized": "Especializado",
  "Operator Included": "Operador Incluido",
  "Self-Operated": "Operado por el Cliente",
  "Color:": "Color:",
  "ID:": "ID:",
  "Total:": "Total:",
  "Total: $": "Total: $",
  "Subtotal:": "Subtotal:",
  "Free": "Gratis",
  "FREE ($0)": "GRATIS ($0)",
  "$0 (No Hold)": "$0 (Sin Retención)",
  "No Credit Card Required": "No Requiere Tarjeta de Crédito",
  "No Credit Card Req.": "Sin Tarjeta Obligatoria",
  "Zero Credit Card Trap": "Sin Trampas de Tarjeta de Crédito",
  "Zero Credit Trap": "Cero Trampas de Crédito",
  "No Bureau Holds": "Sin Retenciones de Buró",
  "Cash, Zelle & Debit accepted": "Se acepta Efectivo, Zelle y Débito",
  "Cash • Zelle • Cash App": "Efectivo • Zelle • Cash App",
  "Cash, Zelle & Stripe": "Efectivo, Zelle y Stripe",

  // Pricing Units
  "/day": "/día",
  "/ day": "/ día",
  "per day": "por día",
  "/mo": "/mes",
  "/ mo": "/ mes",
  "per month": "por mes",
  "/week": "/semana",
  "per week": "por semana",
  "Days": "Días",
  "Day": "Día",
  "Days:": "Días:",
  "Days: $": "Días: $",
  "days": "días",
  "day": "día",

  // Yard & Location
  "Houston Yard": "Patio de Houston",
  "Houston Yard Hub": "Patio de Houston",
  "Houston Yard Ready": "Listo en el Patio de Houston",
  "Houston Yard Inspected": "Inspeccionado en el Patio de Houston",
  "Houston Yard Pickup": "Recogida en el Patio de Houston",
  "SW Houston Yard": "Patio en el Suroeste de Houston",
  "15-Minute Turnaround": "Entrega en 15 Minutos",
  "15-Minute Yard Exit": "Salida del Patio en 15 Minutos",
  "15-Minute Yard Pickup Active": "Recogida en el Patio en 15 Minutos Activa",
  "15-Minute Rapid Yard Turnaround": "Entrega Rápida en el Patio en 15 Minutos",
  "15-Min Yard Pickup": "Recogida en Patio en 15 Min",
  "Turnaround": "Tiempo de Entrega",
  "Inspection": "Inspección",
  "32-Point Certified": "Certificado de 32 Puntos",
  "Yard Phone": "Teléfono del Patio",
  "Yard Hours & Dispatch": "Horario del Patio y Despacho",
  "Yard Location & Contacts": "Ubicación del Patio y Contactos",
  "Quick Navigation": "Navegación Rápida",
  "Fleet Directory": "Directorio de la Flota",
  "Services & Policies": "Servicios y Políticas",
  "Contractor Services & Policies": "Servicios y Políticas para Contratistas",
  "Commercial Jobsite Delivery": "Entrega Comercial en la Obra",
  "Fast Online Quote Request": "Solicitud Rápida de Cotización en Línea",
  "Deposit & Payment Policies": "Políticas de Depósito y Pago",
  "Mon–Sat: 7:00 AM – 7:00 PM": "Lun–Sáb: 7:00 AM – 7:00 PM",
  "Monday – Friday": "Lunes – Viernes",
  "Saturday": "Sábado",
  "Sunday": "Domingo",
  "Sunday: By Appointment & Dispatch": "Domingo: Con Cita y Despacho",
  "Sunday: By Appointment & Emergency Dispatch": "Domingo: Con Cita y Despacho de Emergencia",
  "Follow Us:": "Síganos:",
  "Design by": "Diseñado por",
  "Family & Contractor Owned •": "Propiedad Familiar y de Contratistas •",
  "SW Houston Yard Open • 15-Minute Turnaround": "Patio Abierto en SW Houston • Entrega en 15 Minutos",
  "Need Equipment On Your Jobsite Today?": "¿Necesita Equipo en su Obra Hoy?",
  "Direct contractor dispatch line with zero credit card holds, instant reservation confirmation, and turnkey operator options.": "Línea directa de despacho para contratistas sin retenciones de tarjeta, confirmación instantánea de reserva y opciones de operadores calificados.",
  "Houston’s dependable equipment partner for general contractors, landscapers, tree crews, and builders. Transparent rates, flexible Cash/Zelle terms, and certified operators.": "El socio de equipo confiable en Houston para contratistas generales, paisajistas, cuadrillas de poda y constructores. Tarifas transparentes, términos flexibles en Efectivo/Zelle y operadores certificados.",
  "Houston’s trusted rental source for commercial work trucks, heavy earthmoving machinery, hauling trailers, and specialty contractor units. Fast 15-minute yard turnaround with transparent pricing, Cash/Zelle terms, and certified operators.": "La fuente de renta de confianza en Houston para camiones comerciales de trabajo, maquinaria pesada para movimiento de tierra, remolques de carga y unidades especializadas. Entrega rápida en 15 minutos en el patio con precios transparentes, términos en Efectivo/Zelle y operadores certificados.",
  "Yard Hotline • 15-Min Turnaround": "Línea Directa del Patio • Entrega en 15 Min",
  "47+ Machines": "Más de 47 Máquinas",
  "Turnkey Operators": "Operadores Llave en Mano",
  "© 2026 M3 Rental, LLC. All Rights Reserved. Houston Commercial Fleet & Equipment.": "© 2026 M3 Rental, LLC. Todos los derechos reservados. Flota comercial y equipo en Houston.",
  "Fast Commercial Yard Dispatch": "Despacho Rápido de Patio Comercial",
  "⚡ Equipment hooked & ready in 15 mins": "⚡ Equipo enganchado y listo en 15 min",
  "⚡ 15-Minute Yard Turnaround": "⚡ Entrega en el Patio en 15 Minutos",
};

export interface RegexRule {
  pattern: RegExp;
  replace: (m: RegExpMatchArray) => string;
}

export const dynamicRegexRules: RegexRule[] = [
  // Numbers with units / models: e.g. "47+ Units", "47+ Equipment", "25+ Units", "18+ Units"
  {
    pattern: /^(\d+)\+?\s*Units$/i,
    replace: (m) => `${m[1]}+ Unidades`,
  },
  {
    pattern: /^(\d+)\+?\s*Equipment$/i,
    replace: (m) => `${m[1]}+ Equipos`,
  },
  {
    pattern: /^(\d+)\+?\s*Active Units$/i,
    replace: (m) => `${m[1]}+ Unidades Activas`,
  },
  {
    pattern: /^View All (\d+)\+ Units$/i,
    replace: (m) => `Ver las ${m[1]}+ Unidades`,
  },
  {
    pattern: /^View All (\d+)\+ Inventory →$/i,
    replace: (m) => `Ver Todo el Inventario de más de ${m[1]} Unidades →`,
  },
  {
    pattern: /^Explore (\d+)\+ Units$/i,
    replace: (m) => `Explorar ${m[1]}+ Unidades`,
  },
  {
    pattern: /^Explore All (\d+)\+ Units$/i,
    replace: (m) => `Explorar las ${m[1]}+ Unidades`,
  },
  {
    pattern: /^Explore All (\d+)\+ Equipment$/i,
    replace: (m) => `Ver los ${m[1]}+ Equipos`,
  },
  {
    pattern: /^Browse (\d+)\+ Equipment$/i,
    replace: (m) => `Explorar ${m[1]}+ Equipos`,
  },
  {
    pattern: /^Browse (\d+)\+ Fleet Units$/i,
    replace: (m) => `Explorar más de ${m[1]} Unidades de la Flota`,
  },
  {
    pattern: /^Explore (\d+)\+ Rental Units$/i,
    replace: (m) => `Explorar más de ${m[1]} Unidades de Renta`,
  },
  {
    pattern: /^Explore Full (\d+)\+ Machine Fleet$/i,
    replace: (m) => `Explorar la Flota Completa de ${m[1]}+ Máquinas`,
  },
  {
    pattern: /^Manage All (\d+)\+ Fleet Units$/i,
    replace: (m) => `Administrar las más de ${m[1]} Unidades de la Flota`,
  },
  {
    pattern: /^(\d+)\+ Local Rental Options$/i,
    replace: (m) => `Más de ${m[1]} Opciones de Renta Local`,
  },
  {
    pattern: /^(\d+)\+ Machines$/i,
    replace: (m) => `Más de ${m[1]} Máquinas`,
  },
  {
    pattern: /^(\d+)\+ Commercial Units$/i,
    replace: (m) => `Más de ${m[1]} Unidades Comerciales`,
  },
  {
    pattern: /^(\d+)\+ Commercial-Grade Units$/i,
    replace: (m) => `Más de ${m[1]} Unidades de Grado Comercial`,
  },
  {
    pattern: /^(\d+)\+ Diverse Rental Fleet$/i,
    replace: (m) => `Más de ${m[1]} Equipos Diversos en la Flota de Renta`,
  },
  {
    pattern: /^(\d+)\+?\s*Sets$/i,
    replace: (m) => `${m[1]}+ Juegos`,
  },
  {
    pattern: /^(\d+)\s+Models?\s+Ready$/i,
    replace: (m) => `${m[1]} Modelos Listos`,
  },
  // Days & Duration: e.g. "3 Days", "1 Day", "$180/day × 3 days"
  {
    pattern: /^(\d+)\s*Days?$/i,
    replace: (m) => `${m[1]} ${m[1] === "1" ? "Día" : "Días"}`,
  },
  {
    pattern: /^\$(\d+(?:,\d+)?)\/day\s*[×x]\s*(\d+)\s*days?$/i,
    replace: (m) => `$${m[1]}/día × ${m[2]} días`,
  },
  {
    pattern: /^\$(\d+(?:,\d+)?)\s*\/\s*day$/i,
    replace: (m) => `$${m[1]} / día`,
  },
  {
    pattern: /^\$(\d+(?:,\d+)?)\s*\/\s*mo$/i,
    replace: (m) => `$${m[1]} / mes`,
  },
  {
    pattern: /^From\s+\$(\d+(?:,\d+)?)\/day$/i,
    replace: (m) => `Desde $${m[1]}/día`,
  },
  // Template counts: e.g. "Fleet Equipment (3 items):"
  {
    pattern: /^Fleet Equipment\s*\(\s*(\d+)\s*items?\s*\)\s*:?$/i,
    replace: (m) => `Equipo de Flota (${m[1]} artículos):`,
  },
  {
    pattern: /^All\s*\(\s*(\d+)\s*\)$/i,
    replace: (m) => `Todos (${m[1]})`,
  },
  {
    pattern: /^Equipment\s*\(\s*(\d+)\s*\)$/i,
    replace: (m) => `Equipos (${m[1]})`,
  },
  {
    pattern: /^Articles & Guides\s*\(\s*(\d+)\s*\)$/i,
    replace: (m) => `Artículos y Guías (${m[1]})`,
  },
  {
    pattern: /^Matching Fleet Machinery\s*\(\s*(\d+)\s*\)$/i,
    replace: (m) => `Maquinaria de Flota Coincidente (${m[1]})`,
  },
  {
    pattern: /^Articles & Operational Guides\s*\(\s*(\d+)\s*\)$/i,
    replace: (m) => `Artículos y Guías Operativas (${m[1]})`,
  },
  {
    pattern: /^Showing\s+(\d+)\s+of\s+(\d+)\s+units$/i,
    replace: (m) => `Mostrando ${m[1]} de ${m[2]} unidades`,
  },
  // Actions: e.g. "Call (713) ...", "Call Dispatch (...)", "Remove CAT 320"
  {
    pattern: /^Call Dispatch\s*\((.+)\)$/i,
    replace: (m) => `Llamar a Despacho (${m[1]})`,
  },
  {
    pattern: /^Call\s+Author$/i,
    replace: () => "Llamar al Autor",
  },
  {
    pattern: /^Call\s+(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})$/i,
    replace: (m) => `Llamar al ${m[1]}`,
  },
  {
    pattern: /^Remove\s+(.+)$/i,
    replace: (m) => `Eliminar ${m[1]}`,
  },
  {
    pattern: /^Remove photo\s+(\d+)$/i,
    replace: (m) => `Eliminar foto ${m[1]}`,
  },
  {
    pattern: /^Upload\s+(\d+)$/i,
    replace: (m) => `Subir ${m[1]}`,
  },
  {
    pattern: /^Go to banner\s+(\d+)$/i,
    replace: (m) => `Ir al banner ${m[1]}`,
  },
  {
    pattern: /^Up to\s+(\d+)\s+images/i,
    replace: (m) => `Hasta ${m[1]} imágenes`,
  },
  {
    pattern: /^You can upload up to\s+(\d+)\s+photos\.$/i,
    replace: (m) => `Puede subir hasta ${m[1]} fotos.`,
  },
  {
    pattern: /^Only the first\s+(\d+)\s+photos?\s+were added\.$/i,
    replace: (m) => `Solo se agregaron las primeras ${m[1]} fotos.`,
  },
  // Reading & Blog
  {
    pattern: /^(\d+)\s*min read$/i,
    replace: (m) => `${m[1]} min de lectura`,
  },
  {
    pattern: /^(\d+)%\s*read$/i,
    replace: (m) => `${m[1]}% leído`,
  },
  {
    pattern: /^(\d+)\s*reads$/i,
    replace: (m) => `${m[1]} lecturas`,
  },
  {
    pattern: /^No matches found for "(.+)"$/i,
    replace: (m) => `No se encontraron coincidencias para "${m[1]}"`,
  },
  {
    pattern: /^More Equipment in\s+(.+)$/i,
    replace: (m) => `Más Equipos en ${m[1]}`,
  },
];

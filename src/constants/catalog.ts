import type { DomainOption, FontOption, QrShapeDefinition, ServiceDefinition } from '../types/vebex';

export const VEBEX_LOGO_URL = '/assets/aistudio/image_a236dab3__4__594a9b20.jpg';
export const WHATSAPP_NUMBER_RAW = '994602003030';
export const WHATSAPP_DISPLAY = '60-200-30-30';
export const GUMROAD_WEBSITE_URL = 'https://vebex.gumroad.com/l/tktvgs';
export const GUMROAD_QR_URL = 'https://vebex.gumroad.com/l/dzrjt';
export const GUMROAD_PAYMENT_URL = GUMROAD_WEBSITE_URL;
export const OWNER_EMAIL = 'kassapdoner2027@gmail.com';
export const MAX_LOGO_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const SERVICES: ServiceDefinition[] = [
  {
    id: 'website-builder',
    index: '01',
    title: 'Sayt yaradıcı',
    shortDesc: 'İstənilən biznes sahəsi üçün fərdi dizaynlı, sürətli və mobil uyğun veb-saytların hazırlanması.',
    priceLabel: '10 AZN',
    numericPrice: 10,
    highlight: true,
  },
  {
    id: 'qr-generator',
    index: '02',
    title: 'QR kod yaradıcı',
    shortDesc: '22 fərqli dizayn forması, xüsusi rəng və istəyə bağlı loqo ilə skan edilə bilən QR kodlar.',
    priceLabel: '4 AZN / loqolu 6 AZN',
    numericPrice: 4,
  },
  {
    id: 'online-payment',
    index: '03',
    title: 'Onlayn ödəniş sistemi',
    shortDesc: 'Saytınıza qlobal onlayn ödəniş qəbulu sisteminin qoşulması və təhlükəsiz inteqrasiya.',
    priceLabel: '12 AZN',
    numericPrice: 12,
    whatsappOnly: true,
  },
  {
    id: 'google-maps',
    index: '04',
    title: 'Google xəritəyə əlavə',
    shortDesc: 'İşlətmənizin dəqiq yerinin xəritədə işarələnməsi, biznes məlumatları və loqonun əlavə edilməsi.',
    priceLabel: 'WhatsApp təsdiqi',
    numericPrice: null,
  },
  {
    id: 'electronic-card',
    index: '05',
    title: 'Elektron kart',
    shortDesc: 'Şəxsi və ya korporativ rəqəmsal vizit kartının hazırlanması və paylaşım infrastrukturu.',
    priceLabel: 'WhatsApp təsdiqi',
    numericPrice: null,
    whatsappOnly: true,
  },
  {
    id: 'whatsapp-order',
    index: '06',
    title: 'WhatsApp ilə sifariş',
    shortDesc: 'Müştərilərin birbaşa saytdan WhatsApp üzərindən sürətli sifariş göndərməsi sistemi.',
    priceLabel: 'WhatsApp təsdiqi',
    numericPrice: null,
  },
  {
    id: 'seo-domain',
    index: '07',
    title: 'Google axtarış optimizasiyası',
    shortDesc: 'SpaceShip üzərindən illik domen qeydiyyatı və Google axtarış sistemləri üçün optimizasiya.',
    priceLabel: '25 – 180 AZN / il',
    numericPrice: 40,
  },
];

// Strictly no numbers displayed in UI
export const WEBSITE_TYPES: string[] = [
  'Tanıtım saytı',
  'Korporativ sayt',
  'Landing Page',
  'QR Menyu saytı',
  'Çatdırılma saytı',
  'Onlayn mağaza',
  'Kataloq saytı',
  'Portfolio saytı',
  'Rezervasiya saytı',
  'Bloq saytı',
  'Xəbər portalı',
  'Elanlar saytı',
  'Təhsil saytı',
  'Klinika saytı',
  'Turizm saytı',
  'Əmlak saytı',
  'Avtomobil icarəsi saytı',
  'Bilet satışı saytı',
  'Xidmət saytı',
  'Forum saytı',
  'Digər',
];

export const BUSINESS_FONTS: FontOption[] = [
  { name: 'Plus Jakarta Sans', family: '"Plus Jakarta Sans", sans-serif', category: 'Müasir sans' },
  { name: 'Outfit', family: '"Outfit", sans-serif', category: 'Həndəsi' },
  { name: 'Bricolage Grotesque', family: '"Bricolage Grotesque", sans-serif', category: 'Ekspressiv' },
  { name: 'Montserrat', family: '"Montserrat", sans-serif', category: 'Korporativ' },
  { name: 'Manrope', family: '"Manrope", sans-serif', category: 'Minimalist' },
  { name: 'DM Sans', family: '"DM Sans", sans-serif', category: 'Oxunaqlı' },
  { name: 'Oswald', family: '"Oswald", sans-serif', category: 'Güclü başlıq' },
  { name: 'Playfair Display', family: '"Playfair Display", serif', category: 'Klassik serif' },
  { name: 'Lora', family: '"Lora", serif', category: 'Redaksiya' },
  { name: 'Merriweather', family: '"Merriweather", serif', category: 'Etibarlı serif' },
];

export const DOMAIN_OPTIONS: DomainOption[] = [
  { ext: '.com', annualPrice: 40, label: 'Qlobal standart' },
  { ext: '.org', annualPrice: 30, label: 'Təşkilat və birliklər' },
  { ext: '.net', annualPrice: 35, label: 'Texnologiya və şəbəkə' },
  { ext: '.xyz', annualPrice: 25, label: 'Müasir və sərfəli' },
  { ext: '.ai', annualPrice: 180, label: 'Süni intellekt və startap' },
  { ext: '.online', annualPrice: 40, label: 'Onlayn biznes' },
];

export const QR_SHAPES: QrShapeDefinition[] = [
  { id: 'square', label: 'Klassik kvadrat' },
  { id: 'mosaic-tilt', label: 'Əyri mozaika' },
  { id: 'dots-small', label: 'Kiçik nöqtələr' },
  { id: 'dots-large', label: 'Böyük dairələr' },
  { id: 'h-bars-dots', label: 'Üfüqi çubuqlar' },
  { id: 'v-bars-dots', label: 'Şaquli çubuqlar' },
  { id: 'rounded-liquid', label: 'Yumşaq birləşik' },
  { id: 'chamfer-diag', label: 'Kəsik künclü' },
  { id: 'chamfer-alt', label: 'Alternativ kəsik' },
  { id: 'soft-wave', label: 'Dalğalı yarpaq' },
  { id: 'heavy-liquid', label: 'Qalın axıcı' },
  { id: 'mixed-round-square', label: 'Qarışıq kvadrat' },
  { id: 'mixed-round-dot', label: 'Qarışıq nöqtə' },
  { id: 'bevel-ribbon', label: 'Bükülmüş lent' },
  { id: 'bevel-dot', label: 'Lent və nöqtə' },
  { id: 'heavy-bevel-vbar', label: 'Qalın şaquli' },
  { id: 'heavy-round-square', label: 'Yumru blok' },
  { id: 'pixel-step', label: 'Pilləli piksel' },
  { id: 'step-round', label: 'Pilləli yumru' },
  { id: 'organic-fluid', label: 'Orqanik forma' },
  { id: 'diamond-small', label: 'Kiçik romblar' },
  { id: 'diamond-large', label: 'Böyük romblar' },
];

export const DEFAULT_COLOR_PALETTE_STARTERS = ['#22D3EE', '#7C3AED', '#0F172A', '#F59E0B'];

export const AZERBAIJAN_CITIES = [
  { name: 'Bakı', lat: 40.4093, lng: 49.8671, zoom: 12 },
  { name: 'Gəncə', lat: 40.6828, lng: 46.3606, zoom: 12 },
  { name: 'Sumqayıt', lat: 40.5855, lng: 49.6317, zoom: 12 },
  { name: 'Naxçıvan', lat: 39.2089, lng: 45.4122, zoom: 12 },
];

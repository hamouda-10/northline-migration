// Exact Higgsfield sprite sheet assets served through images.higgs.ai resizer
const RAW_BIKE_SHEET =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_062221_7d37b102-0f45-4179-a736-5d902c916368.png';

const RAW_WHEEL_SHEET =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261206_062228_687cd5ed-73e0-4107-88c1-b82871b44d29.png';

export const BIKE_SHEET_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
  RAW_BIKE_SHEET
)}&w=3504&q=85`;

export const WHEEL_SHEET_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
  RAW_WHEEL_SHEET
)}&w=1024&q=85`;

export const BIKE_SHEET_W = 3504;
export const BIKE_SHEET_H = 2336;
export const BIKE_CELL_W = 986;
export const BIKE_CELL_H = 666;
export const BIKE_ASPECT = BIKE_CELL_W / BIKE_CELL_H;

// Top-left corners in sheet pixels for cells 0..4
export const BIKE_CELLS: [number, number][] = [
  [70, 338], // cell 0: One (white frame, cobalt trim)
  [1236, 338], // cell 1: Air (pale periwinkle)
  [2406, 338], // cell 2: Blue (cobalt)
  [70, 1366], // cell 3: Dusk (graphite)
  [1236, 1366], // cell 4: Sand (sand/beige)
];

export const WHEEL_SHEET_W = 2048;
export const WHEEL_SHEET_H = 2048;

export interface WheelCrop {
  id: string;
  label: string;
  priceDeltaEgp: number;
  standalonePriceEgp: number;
  desc: string;
  box: [number, number, number, number];
}

export const WHEEL_OPTIONS: WheelCrop[] = [
  {
    id: 'five-spoke',
    label: 'خماسية',
    priceDeltaEgp: 0,
    standalonePriceEgp: 4800,
    desc: 'عجلات ألمنيوم خماسية الأذرع متوازنة لشوارع المدينة اليومية.',
    box: [130, 106, 766, 758],
  },
  {
    id: 'classic',
    label: 'كلاسيك',
    priceDeltaEgp: 1400,
    standalonePriceEgp: 5600,
    desc: 'أسلاك ستانلس ستيل كلاسيكية تمنح امتصاصاً ناعماً للصدمات والمطبات.',
    box: [1140, 102, 772, 762],
  },
  {
    id: 'aero',
    label: 'أيرو',
    priceDeltaEgp: 2800,
    standalonePriceEgp: 7200,
    desc: 'جنوط هوائية عميقة تقلل مقاومة الرياح وتزيد من مدى البطارية.',
    box: [130, 1102, 766, 766],
  },
  {
    id: 'mag',
    label: 'ماجنيزيوم',
    priceDeltaEgp: 4200,
    standalonePriceEgp: 8900,
    desc: 'عجلات ماجنيزيوم مصبوبة قطعة واحدة بدون صيانة وبوزن فائق الخفة.',
    box: [1140, 1102, 774, 766],
  },
];

export function getBikeSpriteStyle(cellIndex: number): {
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
} {
  const [x, y] = BIKE_CELLS[cellIndex];
  const sizeX = (BIKE_SHEET_W / BIKE_CELL_W) * 100;
  const sizeY = (BIKE_SHEET_H / BIKE_CELL_H) * 100;
  const posX = (x / (BIKE_SHEET_W - BIKE_CELL_W)) * 100;
  const posY = (y / (BIKE_SHEET_H - BIKE_CELL_H)) * 100;
  return {
    backgroundImage: `url("${BIKE_SHEET_URL}")`,
    backgroundSize: `${sizeX.toFixed(4)}% ${sizeY.toFixed(4)}%`,
    backgroundPosition: `${posX.toFixed(4)}% ${posY.toFixed(4)}%`,
  };
}

export function getWheelSpriteStyle(box: [number, number, number, number]): {
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
} {
  const [x, y, w, h] = box;
  const sizeX = (WHEEL_SHEET_W / w) * 100;
  const sizeY = (WHEEL_SHEET_H / h) * 100;
  const posX = (x / (WHEEL_SHEET_W - w)) * 100;
  const posY = (y / (WHEEL_SHEET_H - h)) * 100;
  return {
    backgroundImage: `url("${WHEEL_SHEET_URL}")`,
    backgroundSize: `${sizeX.toFixed(4)}% ${sizeY.toFixed(4)}%`,
    backgroundPosition: `${posX.toFixed(4)}% ${posY.toFixed(4)}%`,
  };
}

export interface PlikoBike {
  index: number;
  id: string;
  modelAr: string;
  fullNameAr: string;
  priceEgp: number;
  cell: number;
  panel: string;
  watermark: string;
  plus: string;
  tint: string;
  on: string;
  accent: string;
  tagline: string;
  rangeKm: string;
  weightKg: string;
  chargeTime: string;
}

// Exact 5 Pliko models in order 0..4 (start index = 1 -> Fold One)
export const PLIKO_BIKES: PlikoBike[] = [
  {
    index: 0,
    id: 'fold-air',
    modelAr: 'إير',
    fullNameAr: 'فولد إير',
    priceEgp: 84500,
    cell: 1,
    panel: '#6573C2',
    watermark: '#7482CD',
    plus: '#9BA6E3',
    tint: '#DDE1F5',
    on: '#F4F5FC',
    accent: '#5563B4',
    tagline: 'هيكل فائق الخفة بلون السماء الهادئ للتنقل اليومي السلس.',
    rangeKm: '٥٥ كم بالشحنة',
    weightKg: '١٤.٢ كجم',
    chargeTime: '٣ ساعات',
  },
  {
    index: 1,
    id: 'fold-one',
    modelAr: 'وان',
    fullNameAr: 'فولد وان',
    priceEgp: 92000,
    cell: 0,
    panel: '#3A5EB8',
    watermark: '#4C72D0',
    plus: '#6E97EC',
    tint: '#D2DAEC',
    on: '#F2F5FD',
    accent: '#3A5EB8',
    tagline: 'الأيقونة البيضاء بلمسات الكوبالت وإطارات تان الكلاسيكية.',
    rangeKm: '٦٥ كم بالشحنة',
    weightKg: '١٥.٠ كجم',
    chargeTime: '٣.٥ ساعات',
  },
  {
    index: 2,
    id: 'fold-blue',
    modelAr: 'بلو',
    fullNameAr: 'فولد بلو',
    priceEgp: 88500,
    cell: 2,
    panel: '#C8D5F4',
    watermark: '#B6C7F0',
    plus: '#2F52B0',
    tint: '#D6E0F7',
    on: '#1D3378',
    accent: '#2F52B0',
    tagline: 'حضور جريء بأزرق الكوبالت الكامل مع محرك هادئ وعزم قوي.',
    rangeKm: '٦٠ كم بالشحنة',
    weightKg: '١٥.٣ كجم',
    chargeTime: '٣.٥ ساعات',
  },
  {
    index: 3,
    id: 'fold-sand',
    modelAr: 'ساند',
    fullNameAr: 'فولد ساند',
    priceEgp: 79800,
    cell: 4,
    panel: '#A6845B',
    watermark: '#B29168',
    plus: '#D0B896',
    tint: '#EFE6D8',
    on: '#FBF7F0',
    accent: '#8E6E48',
    tagline: 'لون الرمال الدافئ المستوحى من الطبيعة المصرية لرحلات الكورنيش.',
    rangeKm: '٥٢ كم بالشحنة',
    weightKg: '١٤.٨ كجم',
    chargeTime: '٣ ساعات',
  },
  {
    index: 4,
    id: 'fold-dusk',
    modelAr: 'داسك',
    fullNameAr: 'فولد داسك',
    priceEgp: 96400,
    cell: 3,
    panel: '#D8D9DC',
    watermark: '#C9CBCF',
    plus: '#2B2D33',
    tint: '#E1E2E5',
    on: '#24262B',
    accent: '#2B2D33',
    tagline: 'الإصدار الجرافيتي الأعلى أداءً ببطارية ممتدة وإضاءة مدمجة.',
    rangeKm: '٧٥ كم بالشحنة',
    weightKg: '١٥.٦ كجم',
    chargeTime: '٤ ساعات',
  },
];

export type ConfigTabId = 'wheels' | 'saddle' | 'handlebar' | 'basket';

export interface SwatchOption {
  id: string;
  label: string;
  color: string;
  priceDeltaEgp: number;
}

export const CONFIG_TABS: { id: ConfigTabId; label: string }[] = [
  { id: 'wheels', label: 'العجلات' },
  { id: 'saddle', label: 'المقعد' },
  { id: 'handlebar', label: 'المقود' },
  { id: 'basket', label: 'السلة' },
];

export const SWATCH_OPTIONS: Record<Exclude<ConfigTabId, 'wheels'>, SwatchOption[]> = {
  saddle: [
    { id: 'cobalt', label: 'كوبالت', color: '#3A5EB8', priceDeltaEgp: 0 },
    { id: 'black', label: 'أسود', color: '#1B1D22', priceDeltaEgp: 0 },
    { id: 'tan', label: 'جملي', color: '#C99A6B', priceDeltaEgp: 650 },
    { id: 'cream', label: 'كريمي', color: '#EFE7D8', priceDeltaEgp: 650 },
  ],
  handlebar: [
    { id: 'flat', label: 'مسطّح', color: '#2A2D33', priceDeltaEgp: 0 },
    { id: 'riser', label: 'مرتفع', color: '#5B6070', priceDeltaEgp: 850 },
    { id: 'cruiser', label: 'مريح', color: '#9AA0AE', priceDeltaEgp: 1100 },
    { id: 'drop', label: 'رياضي', color: '#C9CDD6', priceDeltaEgp: 1450 },
  ],
  basket: [
    { id: 'black', label: 'أسود', color: '#1B1D22', priceDeltaEgp: 0 },
    { id: 'cobalt', label: 'كوبالت', color: '#3A5EB8', priceDeltaEgp: 450 },
    { id: 'sand', label: 'رملي', color: '#D8C7A8', priceDeltaEgp: 450 },
    { id: 'none', label: 'بدون سلة', color: '#FFFFFF', priceDeltaEgp: -900 },
  ],
};

export interface BikeConfigState {
  wheels: string;
  saddle: string;
  handlebar: string;
  basket: string;
}

export const DEFAULT_BIKE_CONFIG: BikeConfigState = {
  wheels: 'five-spoke',
  saddle: 'cobalt',
  handlebar: 'flat',
  basket: 'black',
};

export function computeConfiguredPrice(bike: PlikoBike, cfg: BikeConfigState): number {
  const w = WHEEL_OPTIONS.find((x) => x.id === cfg.wheels)?.priceDeltaEgp ?? 0;
  const s = SWATCH_OPTIONS.saddle.find((x) => x.id === cfg.saddle)?.priceDeltaEgp ?? 0;
  const h = SWATCH_OPTIONS.handlebar.find((x) => x.id === cfg.handlebar)?.priceDeltaEgp ?? 0;
  const b = SWATCH_OPTIONS.basket.find((x) => x.id === cfg.basket)?.priceDeltaEgp ?? 0;
  return bike.priceEgp + w + s + h + b;
}

export function describeBikeConfig(cfg: BikeConfigState): string {
  const w = WHEEL_OPTIONS.find((x) => x.id === cfg.wheels)?.label ?? 'خماسية';
  const s = SWATCH_OPTIONS.saddle.find((x) => x.id === cfg.saddle)?.label ?? 'كوبالت';
  const h = SWATCH_OPTIONS.handlebar.find((x) => x.id === cfg.handlebar)?.label ?? 'مسطّح';
  const b = SWATCH_OPTIONS.basket.find((x) => x.id === cfg.basket)?.label ?? 'أسود';
  return `عجلات ${w} · مقعد ${s} · مقود ${h} · سلة ${b}`;
}

// Standalone Accessories (using our 4 newly generated #EFF1F4 studio photos)
export interface AccessoryProduct {
  id: string;
  name: string;
  category: 'accessories';
  categoryLabel: string;
  shortDesc: string;
  image: string;
  variants: { id: string; label: string; priceEgp: number }[];
}

export const PLIKO_ACCESSORIES: AccessoryProduct[] = [
  {
    id: 'acc-battery',
    name: 'بطارية بليكو الإضافية 36V القابلة للفك',
    category: 'accessories',
    categoryLabel: 'إكسسوارات وقطع أصلية',
    shortDesc: 'بطارية ليثيوم أسطوانية خفيفة بمؤشر شحن LED تضاعف مدى رحلاتك اليومية.',
    image: '/src/assets/images/pliko_battery_pack_1796658165402.jpg',
    variants: [
      { id: 'bat-360', label: 'سعة قياسية 360Wh (+٥٠ كم)', priceEgp: 11800 },
      { id: 'bat-500', label: 'سعة ممتدة 500Wh (+٨٠ كم)', priceEgp: 15400 },
    ],
  },
  {
    id: 'acc-helmet',
    name: 'خوذة بليكو للمدينة بإضاءة خلفية مدمجة',
    category: 'accessories',
    categoryLabel: 'إكسسوارات وقطع أصلية',
    shortDesc: 'خوذة كوبالت مطفية بحزام جلد جملي وشريط إضاءة LED خلفي قابل للشحن.',
    image: '/src/assets/images/pliko_urban_helmet_1796658165479.jpg',
    variants: [
      { id: 'helm-m', label: 'مقاس M (٥٥–٥٨ سم)', priceEgp: 2850 },
      { id: 'helm-l', label: 'مقاس L (٥٩–٦٢ سم)', priceEgp: 2850 },
    ],
  },
  {
    id: 'acc-lock',
    name: 'قفل فولاذي قابل للطي ضد السرقة',
    category: 'accessories',
    categoryLabel: 'إكسسوارات وقطع أصلية',
    shortDesc: 'مفاصل فولاذ مقوّى مغلفة بالسيليكون الجرافيتي لحماية طلاء الدراجة من الخدش.',
    image: '/src/assets/images/pliko_folding_lock_1796658163568.jpg',
    variants: [
      { id: 'lock-85', label: 'طول ٨٥ سم مع حامل للهيكل', priceEgp: 1950 },
      { id: 'lock-110', label: 'طول ١١٠ سم فائق الأمان', priceEgp: 2450 },
    ],
  },
  {
    id: 'acc-bag',
    name: 'حقيبة حمل الدراجة المطوية للسفر',
    category: 'accessories',
    categoryLabel: 'إكسسوارات وقطع أصلية',
    shortDesc: 'حقيبة قماش مشمّع مقاوم للماء لحمل دراجة بليكو في السيارة أو القطار بسهولة.',
    image: '/src/assets/images/pliko_carry_bag_1796658220837.jpg',
    variants: [
      { id: 'bag-std', label: 'كحلي × رملي (تناسب كل الموديلات)', priceEgp: 3200 },
      { id: 'bag-padded', label: 'إصدار مبطّن للسفر الجوي', priceEgp: 4100 },
    ],
  },
];

export const EGYPT_GOVERNORATES: { name: string; shippingEgp: number; eta: string }[] = [
  { name: 'القاهرة الكبرى (القاهرة / التجمع / المعادي)', shippingEgp: 150, eta: '١ – ٢ يوم عمل' },
  { name: 'الجيزة (الشيخ زايد / ٦ أكتوبر / الدقي)', shippingEgp: 150, eta: '١ – ٢ يوم عمل' },
  { name: 'الإسكندرية والساحل الشمالي', shippingEgp: 220, eta: '٢ – ٣ أيام عمل' },
  { name: 'المنصورة / الدقهلية', shippingEgp: 250, eta: '٢ – ٤ أيام عمل' },
  { name: 'طنطا / الغربية / المنوفية', shippingEgp: 250, eta: '٢ – ٤ أيام عمل' },
  { name: 'الشرقية / العاشر من رمضان', shippingEgp: 240, eta: '٢ – ٣ أيام عمل' },
  { name: 'مدن القناة (بورسعيد / الإسماعيلية / السويس)', shippingEgp: 260, eta: '٢ – ٤ أيام عمل' },
  { name: 'البحر الأحمر (الغردقة / الجونة) وشرم الشيخ', shippingEgp: 350, eta: '٣ – ٥ أيام عمل' },
  { name: 'صعيد مصر (أسيوط / المنيا / الأقصر / أسوان)', shippingEgp: 340, eta: '٣ – ٥ أيام عمل' },
];

export const FREE_SHIPPING_EGP = 5000;

export function formatEgp(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}

export const JOURNAL_ARTICLES = [
  {
    id: 'cairo-commute',
    date: 'شتاء ٢٠٢٦ · دليل المدينة',
    title: 'كيف تختصر ساعة من زحام القاهرة بدراجة قابلة للطي؟',
    body: 'بطيّ دراجة بليكو في أقل من عشر ثوانٍ يمكنك صعود المترو أو وضعها داخل صندوق السيارة أو بجانب مكتبك، مع محرك كهربائي صامت يمنحك حتى ٧٥ كيلومتراً في الشحنة الواحدة.',
  },
  {
    id: 'battery-care',
    date: 'دليل الصيانة · البطارية',
    title: 'العناية ببطارية الليثيوم القابلة للفك في أجواء مصر',
    body: 'احرص على شحن البطارية في درجة حرارة الغرفة وفصلها بعد اكتمال الشحن خلال ٣ إلى ٤ ساعات. جميع بطاريات بليكو مزوّدة بحماية حرارية وضمان محلي لمدة عامين داخل مصر.',
  },
  {
    id: 'wheel-guide',
    date: 'المكوّنات · اختيار العجلات',
    title: 'الفرق بين عجلات خماسية وكلاسيك وأيرو وماجنيزيوم',
    body: 'تمنح عجلات كلاسيك نعومة أعلى على الطرق المرصوفة، بينما توفر عجلات أيرو وماجنيزيوم صلابة فائقة ووزناً أقل وصيانة شبه معدومة للركوب اليومي المكثف.',
  },
];

// Store data. Replace with Zid product data when moving to the platform.
// Crop specs (origin, process, notes, altitude, variety) are copied from the current bag labels.
// Long-form stories are suggested copy and need client confirmation.

window.CB = window.CB || {};

CB.moods = [
  { id: "fruity", label: "فواكه وتوت" },
  { id: "dessert", label: "حلو كالحلويات" },
  { id: "choco", label: "شوكولاتة ومكسرات" },
  { id: "complex", label: "عميق ومختلف" },
];

CB.categories = [
  { id: "all", label: "كل المنتجات" },
  { id: "crops", label: "المحاصيل" },
  { id: "premium", label: "المحاصيل الفاخرة" },
  { id: "boxes", label: "البوكسات" },
  { id: "cups", label: "الأكواب" },
];

CB.products = [
  {
    id: "spacefruit",
    type: "crop",
    premium: true,
    status: "limited",
    name: "سبيس فروت",
    nameEn: "Space Fruits",
    color: "#A58BE8",
    origin: "كولومبيا",
    originEn: "Colombia",
    process: "معالجة خاصة",
    altitude: "1800 – 2000 م",
    notes: ["توت أحمر", "حلاوة", "الكيوي الذهبي", "باشن فروت", "شوكولاتة الروبي"],
    moods: ["fruity", "dessert", "complex"],
    sizes: { 200: 88, 1000: 440 },
    images: { 200: "assets/img/spacefruit-200.webp", 1000: "assets/img/spacefruit-1kg.webp" },
    line: "رحلة فواكه استوائية تنتهي بشوكولاتة الروبي.",
    story:
      "محصول كولومبي بمعالجة خاصة تُخرج منه طبقات فواكه لا تتوقعها من فنجان قهوة: توت أحمر في البداية، ثم الكيوي الذهبي والباشن فروت، وختام بحلاوة شوكولاتة الروبي.",
  },
  {
    id: "coconut",
    type: "crop",
    premium: true,
    status: "limited",
    name: "كوكنت كيك",
    nameEn: "Coconut Cake",
    color: "#86C3E6",
    origin: "كولومبيا",
    originEn: "Colombia",
    process: "تخمير مع جوز الهند",
    altitude: "1800 – 2000 م",
    notes: ["جوز هند", "بذور الفانيلا", "شوكولاتة بيضاء"],
    moods: ["dessert", "choco"],
    sizes: { 200: 88, 1000: 440 },
    images: { 200: "assets/img/coconut-200.webp", 1000: "assets/img/coconut-1kg.webp" },
    line: "كيكة جوز الهند… في فنجان.",
    story:
      "تُخمَّر الحبوب مع جوز الهند، فتخرج بنكهة حلوة وناعمة: جوز هند وبذور فانيلا، وقوام كريمي يذكّرك بالشوكولاتة البيضاء.",
  },
  {
    id: "chelchele",
    type: "crop",
    premium: false,
    status: "available",
    score: "88+",
    name: "شلشلي",
    nameEn: "Chelchele",
    color: "#8DB859",
    origin: "إثيوبيا",
    originEn: "Ethiopia",
    process: "مجففة (Natural)",
    altitude: "2000 – 2200 م",
    notes: ["خوخ", "توت أسود", "حمضية متزنة", "شوكولاتة"],
    moods: ["fruity", "choco"],
    sizes: { 200: 56, 1000: 280 },
    images: { 200: "assets/img/shlshly-200.webp", 1000: "assets/img/shlshly-1kg.webp" },
    line: "إثيوبي متوازن لكل يوم، تقييمه 88+.",
    story:
      "من مرتفعات إثيوبيا على أكثر من 2000 متر. المعالجة المجففة تمنحه حلاوة الخوخ والتوت الأسود، بحمضية متزنة وختام شوكولاتة. خيارك اليومي الذي لا يخذلك.",
  },
  {
    id: "samba",
    type: "crop",
    premium: false,
    status: "new",
    name: "سامبا",
    nameEn: "Samba",
    color: "#E8C547",
    origin: "البرازيل",
    originEn: "Brazil",
    process: "مجففة (Natural)",
    altitude: "1200 – 1400 م",
    notes: ["مكسرات", "بندق", "لوز", "حلوى التوفي", "شوكولاتة داكنة"],
    moods: ["choco", "dessert"],
    sizes: { 200: 42 },
    images: { 200: "assets/img/samba-200.webp" },
    line: "برازيلي دافئ بطعم المكسرات والتوفي.",
    story:
      "محصول برازيلي بقوام ممتلئ ونكهة مريحة: بندق ولوز وحلوى التوفي، وختام بشوكولاتة داكنة. مناسب للإسبريسو والمشروبات بالحليب.",
  },
  {
    id: "peach",
    type: "crop",
    premium: true,
    status: "soon",
    name: "بيتش اند كريم",
    nameEn: "Peach & Cream",
    color: "#F29E66",
    origin: "كولومبيا",
    originEn: "Colombia",
    process: "تخمير مع الخوخ",
    variety: "كاستيلو",
    altitude: "1500 – 1800 م",
    notes: ["خوخ", "فانيلا", "كريمة", "حلاوة عالية", "توت"],
    moods: ["fruity", "dessert"],
    sizes: { 200: 88 },
    images: { 200: "assets/img/peach-200.webp" },
    line: "خوخ وكريمة بحلاوة عالية.",
    story:
      "كاستيلو كولومبي مُخمَّر مع الخوخ. النتيجة فنجان عالي الحلاوة، بطعم الخوخ والفانيلا والكريمة، ولمسة توت في الختام.",
  },
  {
    id: "wadi",
    type: "crop",
    premium: true,
    status: "soon",
    name: "وادي الذهب",
    nameEn: "Wadi Al-Dahab",
    color: "#E2604F",
    origin: "اليمن، مزرعة عتارة",
    originEn: "Yemen, Atarah Farm",
    process: "لا هوائية (Anaerobic)",
    variety: "تيبيكا",
    altitude: "2200 – 2600 م",
    notes: ["تين مجفف", "زبيب", "توت", "برقوق", "لافندر"],
    moods: ["complex", "fruity"],
    sizes: { 200: 97 },
    images: { 200: "assets/img/wadi-200.webp" },
    line: "يمني من ارتفاع 2600 متر، بإيحاءات التين والزبيب واللافندر.",
    story:
      "تيبيكا يمني من مزرعة عتارة على ارتفاع يصل إلى 2600 متر. المعالجة اللاهوائية تمنحه عمق التين المجفف والزبيب والبرقوق، وختاماً زهرياً من اللافندر.",
  },
  {
    id: "box-coconut",
    type: "box",
    status: "available",
    name: "بوكس الكوكنت كيك",
    color: "#86C3E6",
    price: 168,
    oldPrice: 186,
    includes: ["كوكنت كيك", "شلشلي", "سامبا", "أكواب", "ستيكرات خاصة"],
    image: "assets/img/box-coconut.webp",
    line: "ثلاثة محاصيل وأكواب وستيكرات خاصة. هدية جاهزة.",
  },
  {
    id: "box-spacefruit",
    type: "box",
    status: "available",
    name: "بوكس السبيس فروت",
    color: "#A58BE8",
    price: 168,
    oldPrice: 186,
    includes: ["سبيس فروت", "شلشلي", "سامبا", "أكواب"],
    image: "assets/img/box-spacefruit.webp",
    line: "3 محاصيل مختارة بعناية، من الفواكه للشوكولاتة.",
  },
  {
    id: "cups-candy",
    type: "cup",
    status: "available",
    name: "أكواب ورقية: عصا الحلوى",
    price: 17.5,
    unit: "20 كوب · 12 أونصة",
    image: "assets/img/cups-candy.webp",
  },
  {
    id: "cups-gojo",
    type: "cup",
    status: "available",
    name: "أكواب ورقية: ساتورو غوجو",
    price: 17.5,
    unit: "20 كوب · 12 أونصة",
    image: "assets/img/cups-gojo.webp",
  },
  {
    id: "cups-meteors",
    type: "cup",
    status: "available",
    name: "أكواب ورقية: النيازك",
    price: 17.5,
    unit: "20 كوب · 12 أونصة",
    image: "assets/img/cups-meteors.webp",
  },
];

CB.statusLabel = { limited: "كمية محدودة", new: "جديد", soon: "قريباً", available: "" };

// Real reviews from the current store (text, name, date are verbatim).
// rating: the current store shows no stars. 5 is a placeholder; confirm with the client.
// products: ids of the products the review mentions (shown as tags).
CB.reviews = [
  {
    text: "من يوم جربت المحاصيل الفاخره اكثر من ثلاث شهور ما شربت اي محصول غير من عندهم، تجربه وجودة خيالية",
    name: "خالد",
    date: "2026-04-20",
    rating: 5,
    products: ["spacefruit", "coconut"],
    tagLabel: "المحاصيل الفاخرة",
  },
  {
    text: "الشلشلي والسبيس فروت جربته، خيااال",
    name: "رغد",
    date: "2026-04-04",
    rating: 5,
    products: ["chelchele", "spacefruit"],
  },
];

CB.find = (id) => CB.products.find((p) => p.id === id);
CB.minPrice = (p) => (p.type === "crop" ? Math.min(...Object.values(p.sizes)) : p.price);

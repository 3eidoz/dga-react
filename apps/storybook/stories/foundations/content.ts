/** Text of the Foundations pages. Token names, variables and values stay in English in both languages. */
// Dates inside Arabic text are wrapped in U+2066 and U+2069 (direction isolates), or RTL layout shows them reversed.
const ar = {
  overview: {
    intro:
      "كل مكوّن وقالب في كود المنصات الرقمية، كما يسجّله جدول التتبّع في المستودع، مع حالته في Mashrabiya UI. المكتبة غير رسمية، ولا ترتبط بهيئة الحكومة الرقمية ولا تحمل اعتمادها.",
    foundations: "الأساسات",
    statuses: "الحالة",
    total: "العناصر في جدول التتبّع",
    reference: "صفحة الهيئة",
    noReference: "لا توجد صفحة منشورة",
    story: "عرض المكوّن",
    namesNote: "أسماء المكوّنات بالإنجليزية كما في جدول التتبّع.",
  },
  status: {
    "Partially aligned": "متوافق جزئيًا",
    "Not started": "لم يبدأ",
    Blocked: "معلّق",
  } as Record<string, string>,
  families: {
    ACT: "الإجراءات",
    FRM: "النماذج والمدخلات",
    DSP: "عرض المحتوى والبيانات",
    FDB: "الإشعارات والتنبيهات",
    NAV: "التنقّل",
    SHL: "هيكل الواجهة",
    STS: "التحميل والحالة",
    PAT: "القوالب والأنماط",
    COM: "إضافات المجتمع (بلا مواصفة رسمية)",
  } as Record<string, string>,
  pages: {
    color: "نظام الألوان",
    typography: "الطباعة",
    spacing: "التباعد والزوايا",
    elevation: "الظلال",
    icons: "الأيقونات",
  },
  color: {
    intro:
      "جميع ألوان المكتبة كما تُبنى في حزمة الرموز. كل لون يظهر بمتغيّره في CSS وقيمته، ونسبة تباينه مع النص الأبيض والنص الداكن.",
    usage: [
      "في CSS استخدم الرموز الدلالية أولًا، فهي التي يغيّرها التخصيص:",
      "استخدم لوحة الألوان الثابتة فقط حين يجب ألا يتغيّر اللون، مثل الرسوم البيانية.",
      "لا تكتب قيمة hex في ملف أنماط: اللون الناقص قرار تصميمي يُضاف رمزًا، لا إصلاحًا محليًا.",
    ],
    filter: "تصفية بالاسم أو القيمة",
    count: (n: number) => `عدد الألوان: ${n}`,
    semantic: "الرموز الدلالية",
    semanticNote: "ألوان لها معنى: النص والأسطح والحدود والإجراءات والتركيز.",
    palette: "لوحة الألوان",
    paletteNote:
      "قيم ثابتة لا تتغيّر. الأخضر لون العلامة الأساسي، والذهبي والبنفسجي لونان ثانوي وثالث، والرمادي للنصوص والحدود، والأحمر والأصفر والأزرق تحمل معنى. ألوان alpha نسخ شفافة للطبقات والتراكب.",
    components: "ألوان المكوّنات",
    componentsNote: "ألوان يقرؤها مكوّن واحد. غيّرها لتخصيص ذلك المكوّن وحده.",
    onWhite: "مع الأبيض",
    onDark: "مع الداكن",
    translucent: "شفاف: يعتمد التباين على الخلفية",
    none: "لا توجد ألوان مطابقة.",
  },
  typography: {
    intro:
      "خط واحد للعربية والإنجليزية: IBM Plex Sans Arabic، يحمّله التطبيق المستهلك لا المكتبة. لكل حجم ارتفاع سطر مرافق.",
    family: "عائلة الخط",
    weights: "الأوزان",
    sizes: "الأحجام",
    sample: "اطلب خدمة حكومية في خطوات قليلة",
    sampleEn: "Request a government service",
    lineHeight: "ارتفاع السطر",
  },
  spacing: {
    intro: "مقاييس التباعد والزوايا وسماكة الحدود التي تبني عليها المكوّنات.",
    space: "التباعد",
    radius: "الزوايا",
    border: "سماكة الحدود",
  },
  elevation: {
    intro: "سبعة مستويات من الظل. استخدم الأعلى للعناصر التي تطفو فوق الصفحة فقط، مثل النوافذ المنبثقة.",
  },
  icons: {
    intro:
      "لا تشحن Mashrabiya UI مجموعة أيقونات. الرموز أدناه هي كل ما ترسمه المكوّنات بنفسها، وهي رسوم أصلية مؤقتة وليست أيقونات الهيئة. بقية الأيقونات يمرّرها التطبيق المستهلك.",
    builtIn: "الرموز المضمّنة",
    placeholder: "مؤقت",
    drawn: { svg: "SVG", css: "CSS" } as Record<string, string>,
    mirrors: "ينعكس في الاتجاه من اليمين إلى اليسار",
    usedIn: "في",
    marks:
      "علامة الاختيار والنقطة في مربع الاختيار وزر الاختيار ترسمها CSS داخل العنصر نفسه، فتظهر في صفحتيهما.",
    supply: "أيقونات يمرّرها التطبيق",
    supplyNote:
      "الأزرار والحقول والبطاقات تقبل أيقونة من التطبيق وتحدّد حجمها. الأيقونة زخرفية ومخفية عن قارئ الشاشة، وتأخذ لون النص.",
    sizes: "أحجام الأيقونات",
    rules: [
      "ضع aria-hidden على الأيقونة، واكتب المعنى في النص أو في label للزر ذي الأيقونة وحدها.",
      "ارسم بـ currentColor كي تتبع الأيقونة لون الزر في التحويم والتعطيل.",
      "اعكس الأيقونات الاتجاهية (الأسهم والأسهم المنكسرة) في العربية، ولا تعكس علامة الاختيار أو البحث أو التنزيل.",
      "قرار مجموعة الأيقونات ما زال مفتوحًا (البند 6 في خارطة الطريق).",
    ],
    add: "إضافة",
    next: "التالي",
    search: "بحث",
  },
  figma: {
    title: "مقارنة بملف Figma",
    source: "قراءة لملف Foundations من كود المنصات (تصدير \u20662026-11-08\u2069) في \u20662026-12-08\u2069.",
    figmaName: "في Figma",
    color: [
      "تضم اللوحة الآن كل الألوان الأساسية في Figma بالقيم نفسها: 98 لونًا و40 لونًا شفافًا.",
      "تختلف الأسماء: green هنا هو Primary SA Flag، وsuccess هو Green، وwarning هو Yellow، وgold هو Secondary Gold، وlavender هو Tertiary Lavender.",
      "في Figma طبقة دلالية من 366 متغيّرًا بوضعين فاتح وداكن. المكتبة فيها 38 رمزًا دلاليًا ولا وضع داكن بعد (البند 7 في خارطة الطريق).",
    ],
    typography: [
      "الأحجام الاثنا عشر وارتفاعات السطر والعائلة والأوزان الأربعة تطابق Figma.",
      "في Figma تباعد للفقرات لكل حجم، وأنماط مائلة ومسطّرة، وليست رموزًا في المكتبة بعد.",
      "ثلاثة أنماط Display Semibold في Figma (lg وmd وsm) تستخدم خط Inter بدل IBM Plex Sans Arabic، وتعدّها المكتبة خطأ في الملف.",
    ],
    spacing: [
      "قيم الزوايا السبع تطابق Figma.",
      "التباعد يطابق Figma حتى 64px. في Figma أيضًا خطوة 6px وخطوات من 80px إلى 1920px للعروض، وحاويات بعرض أقصى 1280px وحشو 32px على سطح المكتب و16px على الجوال، وليست رموزًا هنا بعد.",
    ],
    elevation: [
      "الظلال من xs إلى 3xl تطابق Figma تمامًا.",
      "في Figma أيضًا أربعة مستويات من تمويه الخلفية (8 و16 و24 و40px)، وليست رموزًا بعد.",
    ],
    icons: [
      "ملف الأيقونات في Figma (تصدير \u20662026-11-08\u2069) فيه 4406 أيقونات، لكل منها نمط خطّي ونمط مصمت، في نحو ستين فئة.",
      "لا يعيد المشروع نشر أيقونات الهيئة، فلا يشحن أيًّا منها.",
    ],
  },
};

const en: typeof ar = {
  overview: {
    intro:
      "Every DGA Platforms Code component and template, as tracked in the repository's traceability matrix, with its status in Mashrabiya UI. The library is unofficial and not affiliated with or endorsed by DGA.",
    foundations: "Foundations",
    statuses: "Status",
    total: "Rows in the traceability matrix",
    reference: "DGA page",
    noReference: "No published page",
    story: "View component",
    namesNote: "Component names are in English, as in the traceability matrix.",
  },
  status: {
    "Partially aligned": "Partially aligned",
    "Not started": "Not started",
    Blocked: "Blocked",
  },
  families: {
    ACT: "Actions",
    FRM: "Forms and inputs",
    DSP: "Content and data display",
    FDB: "Feedback",
    NAV: "Navigation",
    SHL: "UI shell",
    STS: "Loading and status",
    PAT: "Templates and patterns",
    COM: "Community extensions (no official specification)",
  },
  pages: {
    color: "Color system",
    typography: "Typography",
    spacing: "Spacing and radius",
    elevation: "Elevation",
    icons: "Icons",
  },
  color: {
    intro:
      "Every colour the library ships, as built by the tokens package. Each one shows its CSS variable, its value and its contrast with white and with dark text.",
    usage: [
      "In CSS, use the semantic tokens first; they are what theming changes:",
      "Use the fixed palette only when a colour must not change, for example in a chart.",
      "Never write a hex value in a stylesheet: a missing colour is a design decision to add as a token, not a local fix.",
    ],
    filter: "Filter by name or value",
    count: (n: number) => `${n} colours`,
    semantic: "Semantic tokens",
    semanticNote: "Colours with a meaning: text, surfaces, borders, actions and focus.",
    palette: "Palette",
    paletteNote:
      "Fixed values. Green is the primary brand colour, gold and lavender the secondary and tertiary ones, neutral is for text and borders, and red, yellow and blue carry meaning. The alpha colours are translucent versions for overlays and layers.",
    components: "Component colours",
    componentsNote: "Colours read by one component. Change them to theme that component alone.",
    onWhite: "on white",
    onDark: "on dark",
    translucent: "Translucent: contrast depends on the background",
    none: "No colours match.",
  },
  typography: {
    intro:
      "One family for Arabic and English: IBM Plex Sans Arabic, loaded by the consuming app, not by the library. Each size has a matching line height.",
    family: "Font family",
    weights: "Weights",
    sizes: "Sizes",
    sample: "اطلب خدمة حكومية في خطوات قليلة",
    sampleEn: "Request a government service",
    lineHeight: "line height",
  },
  spacing: {
    intro: "The spacing, corner radius and border width scales the components are built on.",
    space: "Spacing",
    radius: "Radius",
    border: "Border width",
  },
  elevation: {
    intro:
      "Seven shadow levels. Keep the higher ones for elements that float above the page, such as dialogs.",
  },
  icons: {
    intro:
      "Mashrabiya UI ships no icon set. The glyphs below are everything the components draw themselves: original placeholders, not the DGA icons. Every other icon is supplied by the consuming app.",
    builtIn: "Built-in glyphs",
    placeholder: "Placeholder",
    drawn: { svg: "SVG", css: "CSS" },
    mirrors: "Mirrors in right-to-left text",
    usedIn: "In",
    marks:
      "The checkbox tick and the radio dot are drawn with CSS inside the control itself, so they appear on those components' pages.",
    supply: "Icons you supply",
    supplyNote:
      "Buttons, fields and cards take an icon from the app and size it. The icon is decorative, hidden from screen readers, and takes the text colour.",
    sizes: "Icon sizes",
    rules: [
      "Set aria-hidden on the icon and put the meaning in the text, or in label for an icon-only button.",
      "Draw with currentColor so the icon follows the button colour on hover and when disabled.",
      "Mirror directional icons (arrows, chevrons) in Arabic; never mirror a tick, search or download icon.",
      "The icon set decision is still open (item 6 of the roadmap backlog).",
    ],
    add: "Add",
    next: "Next",
    search: "Search",
  },
  figma: {
    title: "Compared with Figma",
    source: "Reading of the Platforms Code Foundations file (export of 2026-11-08), made on 2026-12-08.",
    figmaName: "Figma",
    color: [
      "The palette now holds every Figma primitive with the same values: 98 colours and 40 alpha colours.",
      "The names differ: green here is Primary SA Flag, success is Green, warning is Yellow, gold is Secondary Gold and lavender is Tertiary Lavender.",
      "Figma has a semantic layer of 366 variables in light and dark modes. The library has 38 semantic tokens and no dark mode yet (roadmap backlog item 7).",
    ],
    typography: [
      "The 12 sizes, their line heights, the family and the four weights match Figma.",
      "Figma also defines paragraph spacing per size, and italic and underlined styles; these are not tokens in the library yet.",
      "Three Figma Display Semibold styles (lg, md and sm) use Inter instead of IBM Plex Sans Arabic; the library treats this as an error in the file.",
    ],
    spacing: [
      "All 7 radius values match Figma.",
      "Spacing matches Figma up to 64px. Figma also has a 6px step, steps from 80px to 1920px for widths, and containers (1280px maximum, 32px padding on desktop and 16px on mobile); these are not tokens here yet.",
    ],
    elevation: [
      "Shadows xs to 3xl match Figma exactly.",
      "Figma also has four backdrop blurs (8, 16, 24 and 40px); these are not tokens yet.",
    ],
    icons: [
      "The Figma Icons file (export of 2026-11-08) has 4,406 icons, each in a stroke and a solid style, in about 60 categories.",
      "The project does not redistribute the DGA icons, so the library ships none of them.",
    ],
  },
};

export const ft = (locale: unknown) => (locale === "en" ? en : ar);

import type {
  ArchitectureHighlight,
  CategoryDTO,
  ExperienceItem,
  ProcessStep,
  ProjectDTO,
  ServiceItem,
  TechCategoryDTO,
  TestimonialDTO,
} from "@/types/portfolio";

export const SEED_CATEGORIES: CategoryDTO[] = [
  {
    id: "cat-ecommerce",
    slug: "ecommerce",
    nameAr: "متاجر إلكترونية",
    nameEn: "E-Commerce",
    order: 1,
  },
  {
    id: "cat-saas",
    slug: "saas",
    nameAr: "منصات SaaS",
    nameEn: "SaaS Platforms",
    order: 2,
  },
  {
    id: "cat-erp",
    slug: "erp",
    nameAr: "أنظمة ERP",
    nameEn: "ERP Systems",
    order: 3,
  },
  {
    id: "cat-edtech",
    slug: "edtech",
    nameAr: "تعليم إلكتروني",
    nameEn: "EdTech",
    order: 4,
  },
];

export const SEED_TECH_CATEGORIES: TechCategoryDTO[] = [
  {
    id: "tech-cat-frontend",
    nameAr: "هندسة الواجهات وتجربة المستخدم",
    nameEn: "Frontend & UI Architecture",
    order: 1,
    technologies: [
      { id: "tech-nextjs", name: "Next.js (App Router)", icon: "layers", isHighlighted: true, techCategoryId: "tech-cat-frontend" },
      { id: "tech-react", name: "React.js", icon: "atom", isHighlighted: true, techCategoryId: "tech-cat-frontend" },
      { id: "tech-ts", name: "TypeScript", icon: "code", isHighlighted: true, techCategoryId: "tech-cat-frontend" },
      { id: "tech-tailwind", name: "Tailwind CSS", icon: "palette", isHighlighted: true, techCategoryId: "tech-cat-frontend" },
      { id: "tech-shadcn", name: "shadcn/ui", icon: "component", isHighlighted: true, techCategoryId: "tech-cat-frontend" },
      { id: "tech-framer", name: "Framer Motion & GSAP", icon: "sparkles", isHighlighted: true, techCategoryId: "tech-cat-frontend" },
      { id: "tech-mui", name: "Material UI", icon: "layout", isHighlighted: false, techCategoryId: "tech-cat-frontend" },
      { id: "tech-sass", name: "SASS / CSS3", icon: "paintbrush", isHighlighted: false, techCategoryId: "tech-cat-frontend" },
    ],
  },
  {
    id: "tech-cat-state",
    nameAr: "إدارة الحالة والبيانات والمصادقة",
    nameEn: "State, Data & Auth",
    order: 2,
    technologies: [
      { id: "tech-redux", name: "Redux Toolkit", icon: "database", isHighlighted: true, techCategoryId: "tech-cat-state" },
      { id: "tech-zustand", name: "Zustand", icon: "box", isHighlighted: true, techCategoryId: "tech-cat-state" },
      { id: "tech-rq", name: "React Query", icon: "refresh-cw", isHighlighted: true, techCategoryId: "tech-cat-state" },
      { id: "tech-rest", name: "REST API", icon: "plug", isHighlighted: true, techCategoryId: "tech-cat-state" },
      { id: "tech-graphql", name: "GraphQL API", icon: "network", isHighlighted: true, techCategoryId: "tech-cat-state" },
      { id: "tech-nextauth", name: "NextAuth.js", icon: "shield", isHighlighted: true, techCategoryId: "tech-cat-state" },
      { id: "tech-clerk", name: "Clerk", icon: "key", isHighlighted: true, techCategoryId: "tech-cat-state" },
    ],
  },
  {
    id: "tech-cat-backend",
    nameAr: "قواعد البيانات والأنظمة الخلفية",
    nameEn: "Backend & Databases",
    order: 3,
    technologies: [
      { id: "tech-prisma", name: "Prisma ORM", icon: "database", isHighlighted: true, techCategoryId: "tech-cat-backend" },
      { id: "tech-supabase", name: "Supabase PostgreSQL & RLS", icon: "shield-check", isHighlighted: true, techCategoryId: "tech-cat-backend" },
      { id: "tech-firebase", name: "Firebase", icon: "flame", isHighlighted: false, techCategoryId: "tech-cat-backend" },
      { id: "tech-rbac", name: "Multi-Tenant RBAC", icon: "users", isHighlighted: true, techCategoryId: "tech-cat-backend" },
      { id: "tech-subdomains", name: "Subdomain Routing", icon: "globe", isHighlighted: true, techCategoryId: "tech-cat-backend" },
    ],
  },
  {
    id: "tech-cat-perf",
    nameAr: "الأداء ومحركات البحث والأدوات",
    nameEn: "Performance, SEO & Tooling",
    order: 4,
    technologies: [
      { id: "tech-intl", name: "next-intl (RTL/LTR)", icon: "languages", isHighlighted: true, techCategoryId: "tech-cat-perf" },
      { id: "tech-ssr", name: "SSR / ISR & SEO", icon: "search", isHighlighted: true, techCategoryId: "tech-cat-perf" },
      { id: "tech-lighthouse", name: "Core Web Vitals 95+", icon: "gauge", isHighlighted: true, techCategoryId: "tech-cat-perf" },
      { id: "tech-git", name: "Git & GitHub", icon: "git-branch", isHighlighted: true, techCategoryId: "tech-cat-perf" },
      { id: "tech-vercel", name: "Vercel", icon: "triangle", isHighlighted: true, techCategoryId: "tech-cat-perf" },
    ],
  },
];

const allTechs = SEED_TECH_CATEGORIES.flatMap((c) => c.technologies);
const pickTechs = (names: string[]) =>
  allTechs.filter((t) => names.includes(t.name));

const categoryMap = new Map(SEED_CATEGORIES.map((c) => [c.slug, c]));

export const SEED_PROJECTS: ProjectDTO[] = [
  // =========================================================================
  // 1. AGENCY PROJECT (Public on North Code Home, /projects, and Sitemap)
  // =========================================================================
  {
    id: "proj-sidr-parfums",
    slug: "sidr-parfums",
    titleAr: "سدر للعطور — SIDR PARFUMS",
    titleEn: "SIDR PARFUMS",
    summaryAr:
      "متجر عطور فاخر باللغتين العربية والإنجليزية يدعم البيع بالجنيه والريال والدرهم، مع تجربة تسوق راقية ولوحة إدارة سهلة لمتابعة الطلبات.",
    summaryEn:
      "Luxury bilingual (AR/EN) fragrance store supporting EGP, SAR, and AED checkout, crafted for refined mobile browsing and effortless order management.",
    challengeAr:
      "كان التحدي تقديم تجربة تسوق تليق بعلامة عطور فاخرة على الموبايل، مع إمكانية التبديل الفوري بين العربية والإنجليزية وعملات مصر والسعودية والإمارات بكل سلاسة ووضوح.",
    challengeEn:
      "Delivering a calm, high-trust luxury shopping experience on mobile while letting customers switch effortlessly between Arabic, English, and EGP/SAR/AED pricing.",
    solutionAr:
      "تم بناء متجر متكامل فائق السرعة يبرز قيمة كل عطر بوضوح، مع سلة تسوق مرنة، خطوات شراء مبسطة، ولوحة تحكم شاملة لإدارة المنتجات والمخزون والطلبات بأمان تام.",
    solutionEn:
      "Built a fast, refined online boutique showcasing each fragrance story with an intuitive shopping bag, frictionless checkout, and a unified store management dashboard.",
    metricsAr: "عربي وإنجليزي • 3 عملات (EGP/SAR/AED)",
    metricsEn: "Bilingual AR/EN • 3 Currencies (EGP/SAR/AED)",
    featuresAr: [
      "واجهة كاملة باللغتين العربية والإنجليزية مع تحويل فوري للأسعار بين الجنيه والريال والدرهم",
      "صفحات منتجات أنيقة تبرز فخامة العطور وتعمل بسرعة فائقة على جميع الهواتف",
      "لوحة تحكم سهلة وآمنة لإدارة المنتجات والطلبات والمخزون",
      "سلة مشتريات سلسة وتجربة إتمام طلب سريعة تقلل فقدان العملاء",
    ],
    featuresEn: [
      "Seamless Arabic & English storefront with instant EGP, SAR, and AED pricing",
      "Editorial luxury product pages engineered for effortless mobile browsing",
      "Easy-to-use store dashboard for managing inventory, collections, and orders",
      "Smooth shopping bag and fast checkout flow designed to maximize sales",
    ],
    architectureAr:
      "تطبيق بنية Config-Driven للعملات واللغات مع عزل كامل لبيانات العملاء والطلبات عبر Supabase Row-Level Security وطبقة التحقق بـ Prisma ORM.",
    architectureEn:
      "Config-driven multi-currency commerce architecture paired with Prisma ORM and Supabase PostgreSQL Row-Level Security for isolated tenant/admin operations.",
    year: "2026",
    roleAr: "تطوير وتنفيذ متكامل — North Code",
    roleEn: "End-to-End Store Launch — North Code",
    companyName: "North Code",
    thumbnail: "/projects/sidr-parfums.png",
    gallery: ["/projects/sidr-parfums.png"],
    liveUrl: "https://sidr-parfums.vercel.app",
    githubUrl: null,
    scope: "AGENCY",
    status: "PUBLISHED",
    isFeatured: true,
    order: 1,
    category: categoryMap.get("ecommerce")!,
    technologies: pickTechs([
      "Next.js (App Router)",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Framer Motion & GSAP",
      "Zustand",
      "Prisma ORM",
      "Supabase PostgreSQL & RLS",
    ]),
  },

  // =========================================================================
  // 2–6. ENGINEERING PROJECTS (Company work from CV — Unlisted /engineering)
  // =========================================================================
  {
    id: "proj-nab-platform",
    slug: "nab-platform",
    titleAr: "منصة ناب — Nab Platform",
    titleEn: "Nab Platform",
    summaryAr:
      "منظومة رعاية صحية للأسنان (B2B/B2C) تربط المرضى والعيادات والموردين عبر 4 بوابات ويب وتخدم أكثر من 10,000 مستخدم نشط.",
    summaryEn:
      "Multi-portal B2B/B2C dental healthcare ecosystem connecting patients, clinics, suppliers, and super-admins across 4 web portals serving 10,000+ active users.",
    challengeAr:
      "تشتت العمل بين المرضى الباحثين عن أطباء أسنان، والعيادات التي تدير مواعيدها ومشترياتها يدوياً، والموردين الذين يفتقرون لمنصة طلبات جملة وتسويات مالية منظمة.",
    challengeEn:
      "Dental care operations were fragmented across manual spreadsheets for clinics, unindexed provider discovery for patients, and phone-based wholesale ordering for medical suppliers.",
    solutionAr:
      "تصميم وتطوير واجهات مترابطة للـ 4 بوابات (بوابة المرضى B2C، نظام العيادات والمتجر B2B، سوق الموردين، ولوحة الحوكمة) مع إدارة حالة متقدمة وتحكم بالصلاحيات RBAC وتحسين سرعة التحميل بنسبة 35%.",
    solutionEn:
      "Architected responsive frontends across the B2C patient portal, B2B clinic SaaS & store, supplier marketplace, and super-admin console with RBAC, advanced filtering, and 35% faster load speeds.",
    metricsAr: "+10,000 مستخدم نشط • أسرع 35%",
    metricsEn: "10,000+ Active Users • 35% Faster Load",
    featuresAr: [
      "بوابة المرضى B2C: بحث متقدم عن الأطباء، حجز مواعيد، نقاط ولاء، وبروفايلات مهيأة للـ SEO والذكاء الاصطناعي",
      "نظام إدارة العيادات B2B: جداول المواعيد، سجلات المرضى، صلاحيات المساعدين، الفواتير، ومتجر مستلزمات مدمج",
      "سوق الموردين B2B: إدارة المخزون، معالجة طلبات الجملة، العروض، النزاعات، والتسويات المالية",
      "لوحة الحوكمة المركزية: اعتماد العيادات والأطباء، مراجعة المنتجات، وحل النزاعات",
    ],
    featuresEn: [
      "B2C Patient Portal: Advanced doctor search, appointment booking, loyalty points, and AI/SEO-indexed profiles",
      "B2B SaaS Clinic & Store: Schedule management, patient records, assistant RBAC, billing, and integrated supply store",
      "B2B Supplier Marketplace: Inventory management, bulk order processing, promotions, disputes, and settlements",
      "Super-Admin Governance: Clinic/doctor accreditation, product moderation, dispute resolution, and system setup",
    ],
    architectureAr:
      "هندسة واجهات لـ 4 بوابات متكاملة مع مصفوفة صلاحيات RBAC دقيقة، مزامنة حالة البحث والفلاتر، وتحسين مسارات التحميل لتقليل الزمن بنسبة 35%.",
    architectureEn:
      "Unified 4-portal frontend architecture enforcing strict Role-Based Access Control (RBAC), complex multi-filter search state, and optimized data fetching yielding 35% faster page loads.",
    year: "2026",
    roleAr: "مهندس واجهات أمامية (Part-time) — SoftKhana",
    roleEn: "Frontend Developer (Part-time) — SoftKhana",
    companyName: "SoftKhana",
    thumbnail: "/projects/nab-platform.png",
    gallery: ["/projects/nab-platform.png"],
    liveUrl: "https://www.nabline.com/",
    githubUrl: null,
    scope: "ENGINEERING",
    status: "PUBLISHED",
    isFeatured: true,
    order: 2,
    category: categoryMap.get("saas")!,
    technologies: pickTechs([
      "Next.js (App Router)",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "React Query",
      "REST API",
      "Multi-Tenant RBAC",
    ]),
  },
  {
    id: "proj-gold-pro",
    slug: "gold-pro",
    titleAr: "جولد برو — Gold Pro ERP",
    titleEn: "Gold Pro ERP",
    summaryAr:
      "نظام ERP متخصص لإدارة وتجارة الذهب يشمل فواتير البيع والشراء والمرتجعات وإدارة الفروع والصلاحيات والتقارير المالية.",
    summaryEn:
      "Specialized ERP system for gold trading & operations covering purchase/sales invoices, refunds, multi-branch inventory, user permissions, and financial reporting.",
    challengeAr:
      "طبيعة تجارة الذهب تتطلب دقة متناهية في حسابات الأعيرة والأوزان والمرتجعات عبر فروع متعددة، مع حل مشكلات أداء الشاشات المعقدة وربطها بأنظمة خارجية.",
    challengeEn:
      "Gold trading operations demand exact precision across karat weights, refunds, and multi-branch inventory while maintaining responsive UI performance and external system integrations.",
    solutionAr:
      "إصلاح أعطال الصفحات الحرجة، تطوير شاشات وعمليات جديدة، تسريع استجابة الواجهات، وبناء تكامل مستقر مع الأنظمة الخارجية وصلاحيات المستخدمين.",
    solutionEn:
      "Resolved critical page bottlenecks, built new operational modules, accelerated UI rendering performance, and integrated external enterprise workflows with granular permissions.",
    metricsAr: "نظام ERP متعدد الفروع",
    metricsEn: "Multi-Branch Gold ERP",
    featuresAr: [
      "إدارة فواتير الشراء والبيع والمرتجعات بدقة محاسبية عالية",
      "بحث واستعلامات متقدمة عبر المخزون وحركة الفروع المتعددة",
      "نظام صلاحيات مستخدمين دقيق وتقارير مالية وإدارية شاملة",
      "تكامل مع الأنظمة الخارجية وتحسين ملحوظ في سرعة أداء الشاشات",
    ],
    featuresEn: [
      "Purchase invoices, sales invoices, and refunds with exact weight/karat workflows",
      "Fast enterprise search and inquiries across multi-branch inventory",
      "Granular user permissions and comprehensive financial reporting",
      "External system integrations and significant UI performance tuning",
    ],
    architectureAr:
      "تطوير شاشات بيانات عالية الكثافة لنظام ERP مالي مع تحسين إعادة التصيير (Re-renders) والربط مع واجهات برمجية خارجية.",
    architectureEn:
      "High-density ERP data interfaces engineered with optimized re-render boundaries, granular permission guards, and external API integrations.",
    year: "2025 – 2026",
    roleAr: "مهندس واجهات أمامية (Full-time) — Future Software",
    roleEn: "Frontend Developer (Full-time) — Future Software",
    companyName: "Future Software",
    thumbnail: "/projects/gold-pro.svg",
    gallery: ["/projects/gold-pro.svg"],
    liveUrl: null,
    githubUrl: null,
    scope: "ENGINEERING",
    status: "PUBLISHED",
    isFeatured: true,
    order: 3,
    category: categoryMap.get("erp")!,
    technologies: pickTechs([
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Redux Toolkit",
      "REST API",
    ]),
  },
  {
    id: "proj-zero-to-hero",
    slug: "zero-to-hero",
    titleAr: "منصة Zero To Hero التعليمية",
    titleEn: "Zero To Hero",
    summaryAr:
      "منصة تعليم إلكتروني متكاملة تتيح شراء الكورسات أو الاشتراك الكامل مع كوبونات الخصم ومكتبات المدربين — حققت +95 Lighthouse وزيادة +40% في التسجيلات.",
    summaryEn:
      "Modern online learning platform supporting individual course purchases and subscriptions with coupons and instructor libraries — achieving 95+ Lighthouse and +40% enrollments.",
    challengeAr:
      "تقديم تجربة تعلم سلسة وسريعة التحميل تدعم مستويات اشتراك متعددة وكوبونات خصم وفلاتر متقدمة دون بطء أو زيادة في حجم ملفات الجافاسكريبت.",
    challengeEn:
      "Delivering an engaging online learning experience with subscription unlocks, discount coupons, and advanced filtering while eliminating heavy bundle bloat.",
    solutionAr:
      "قيادة تطوير الواجهة الأمامية بالكامل من تصميم المعمارية حتى النشر على Vercel، مع تقليل حجم الـ Bundle بنسبة 25% وتحقيق نتيجة +95 على Google Lighthouse.",
    solutionEn:
      "Led end-to-end frontend engineering from architecture to Vercel deployment, cutting bundle size by 25%, achieving a 95+ Lighthouse score, and supporting +40% course enrollments.",
    metricsAr: "+95 Lighthouse • +40% تسجيلات",
    metricsEn: "95+ Lighthouse • +40% Enrollments",
    featuresAr: [
      "شراء كورسات منفردة أو فتح المحتوى بالكامل عبر خطط الاشتراك",
      "نظام كوبونات خصم، المفضلة، ومكتبات مخصصة لكل مدرب",
      "تصفية وبحث متقدم للدورات مع تجربة مستخدم سلسة على الموبايل",
      "تقليل حجم الـ Bundle بنسبة 25% وتحقيق +95 على Google Lighthouse",
    ],
    featuresEn: [
      "Individual course checkout plus full-catalog subscription plans",
      "Discount coupons, favorites, and dedicated instructor course libraries",
      "Advanced multi-criteria filtering for frictionless course discovery",
      "25% smaller JavaScript bundle and 95+ Google Lighthouse performance score",
    ],
    architectureAr:
      "تقسيم ذكي للكود (Code Splitting) وتحميل كسول للمكونات الثقيلة مع تحسين الـ Assets للوصول لنتيجة +95 في Core Web Vitals.",
    architectureEn:
      "End-to-end Next.js frontend architecture using route-level code splitting, dynamic imports, and bundle analysis to cut bundle size by 25% and hit 95+ Lighthouse.",
    year: "2024 – 2025",
    roleAr: "مهندس واجهات أمامية (Full-time) — Matrix Clouds",
    roleEn: "Frontend Developer (Full-time) — Matrix Clouds",
    companyName: "Matrix Clouds",
    thumbnail: "/projects/zero-to-hero.png",
    gallery: ["/projects/zero-to-hero.png"],
    liveUrl: "https://zero-to-hero.net/",
    githubUrl: null,
    scope: "ENGINEERING",
    status: "PUBLISHED",
    isFeatured: false,
    order: 4,
    category: categoryMap.get("edtech")!,
    technologies: pickTechs([
      "Next.js (App Router)",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Core Web Vitals 95+",
      "Vercel",
    ]),
  },
  {
    id: "proj-ayadty",
    slug: "ayadty",
    titleAr: "منصة عيادتي — Ayadty SaaS",
    titleEn: "Ayadty",
    summaryAr:
      "منصة SaaS لإدارة العيادات بنطاقات فرعية متعددة (Multi-Tenant Subdomains) ونظام CMS وصلاحيات RBAC تخدم أكثر من 50 عيادة.",
    summaryEn:
      "Multi-tenant SaaS clinic management platform featuring subdomain routing, custom CMS, and role-based permissions serving 50+ clinics.",
    challengeAr:
      "كل عيادة تحتاج نطاقها الفرعي الخاص وصفحتها التعريفية ولوحة إدارة كاملة للأطباء والمساعدين والمرضى، مع تقليل وقت تجهيز وتشغيل كل عيادة جديدة.",
    challengeEn:
      "Each clinic needed an isolated subdomain, public landing page, CMS, and role-specific workflows for doctors, assistants, and patients without lengthy manual onboarding.",
    solutionAr:
      "بناء صفحة العيادة ونظام الـ CMS وعمليات CRUD كاملة، مع تنفيذ Subdomain Routing وحل مشاكل التوجيه، وتطبيق صلاحيات RBAC ودعم تعدد اللغات مما قلص وقت الـ Onboarding بنسبة 30%.",
    solutionEn:
      "Built the clinic landing/CMS, full CRUD operational pages, multi-tenant subdomain routing, RBAC for doctors/assistants/patients, and multilingual validation — cutting onboarding time by 30%.",
    metricsAr: "+50 عيادة • -30% وقت التشغيل",
    metricsEn: "50+ Clinics • -30% Onboarding Time",
    featuresAr: [
      "توجيه ديناميكي بالنطاقات الفرعية (Multi-tenant Subdomain Routing) لكل عيادة",
      "صفحة تعريفية لكل عيادة مع نظام CMS لإدارة المحتوى بمرونة",
      "صلاحيات أدوار منفصلة للأطباء والمساعدين والمرضى (RBAC)",
      "عمليات CRUD متكاملة مع دعم تعدد اللغات والتحقق الصارم من النماذج",
    ],
    featuresEn: [
      "Multi-tenant subdomain routing and redirection resolution for 50+ live clinics",
      "Clinic landing pages powered by an integrated CMS for content management",
      "Role-based permissions separating doctor, assistant, and patient workflows",
      "Full CRUD clinic modules with multilingual support and robust form validation",
    ],
    architectureAr:
      "توجيه طلبات النطاقات الفرعية عبر Edge Middleware مع ربط كل Subdomain بسياق العيادة وصلاحيات RBAC متعددة المستويات.",
    architectureEn:
      "Multi-tenant subdomain resolution isolating tenant context per clinic domain alongside full CRUD workflows and three-tier RBAC.",
    year: "2023 – 2024",
    roleAr: "مهندس واجهات أمامية (Full-time) — Kyanlabs",
    roleEn: "Frontend Developer (Full-time) — Kyanlabs",
    companyName: "Kyanlabs",
    thumbnail: "/projects/ayadty.png",
    gallery: ["/projects/ayadty.png"],
    liveUrl: "https://ayadty.com/",
    githubUrl: null,
    scope: "ENGINEERING",
    status: "PUBLISHED",
    isFeatured: true,
    order: 5,
    category: categoryMap.get("saas")!,
    technologies: pickTechs([
      "Next.js (App Router)",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Subdomain Routing",
      "Multi-Tenant RBAC",
      "next-intl (RTL/LTR)",
    ]),
  },
  {
    id: "proj-shops-coupons",
    slug: "shops-coupons",
    titleAr: "شوبس كوبونز — Shops Coupons",
    titleEn: "Shops Coupons",
    summaryAr:
      "منصة كوبونات وخصومات متعددة اللغات بـ SSR/SEO حققت زيادة +50% في الزيارات العضوية مع عرض فوري لأكثر من 1,000 عرض نشط.",
    summaryEn:
      "Multilingual (next-intl) coupon discovery platform boosting organic traffic by +50% via optimized SSR/SEO and sub-second rendering for 1,000+ active offers.",
    challengeAr:
      "تصفح وبحث فوري عبر أكثر من 1,000 متجر وكوبون خصم بعدة لغات مع تحقيق أعلى ظهور ممكن في نتائج بحث جوجل وزمن استجابة أقل من ثانية.",
    challengeEn:
      "Supporting real-time store search and instant coupon redemption across 1,000+ active offers in multiple languages while maximizing Google organic search visibility.",
    solutionAr:
      "بناء التطبيق من الصفر بـ Next.js وnext-intl مع تحسين كامل للـ SSR والـ SEO ومسارات نسخ وتفعيل الكوبونات في أجزاء من الثانية.",
    solutionEn:
      "Built the frontend application from scratch with real-time shop search, streamlined coupon redemption flows, next-intl localization, and SSR/SEO tuning driving +50% organic traffic.",
    metricsAr: "+50% زيارات عضوية • +1,000 عرض",
    metricsEn: "+50% Organic Traffic • 1,000+ Offers",
    featuresAr: [
      "بحث لحظي عن المتاجر وتصفية حسب التصنيف مع عرض الكوبونات فوراً",
      "دعم كامل لتعدد اللغات عبر next-intl",
      "تهيئة SSR وSEO متقدمة رفعت الزيارات العضوية بنسبة 50%",
      "أداء فائق السرعة في أقل من ثانية لأكثر من 1,000 كوبون خصم نشط",
    ],
    featuresEn: [
      "Real-time shop search, category browsing, and one-click coupon redemption flows",
      "Seamless multilingual support powered by next-intl",
      "Optimized SSR and semantic SEO lifting organic traffic by 50%",
      "Sub-second page rendering across more than 1,000 active discount offers",
    ],
    architectureAr:
      "استخدام Server-Side Rendering وMetadata ديناميكية مع next-intl لتحقيق فهرسة مثالية في محركات البحث وسرعة أقل من ثانية لأكثر من 1,000 صفحة.",
    architectureEn:
      "Server-rendered Next.js architecture paired with next-intl dynamic metadata and lean client hydration to achieve sub-second rendering for 1,000+ offers.",
    year: "2023 – 2024",
    roleAr: "مهندس واجهات أمامية (Full-time) — Kyanlabs",
    roleEn: "Frontend Developer (Full-time) — Kyanlabs",
    companyName: "Kyanlabs",
    thumbnail: "/projects/shops-coupons.png",
    gallery: ["/projects/shops-coupons.png"],
    liveUrl: "https://shops-coupons.com/",
    githubUrl: null,
    scope: "ENGINEERING",
    status: "PUBLISHED",
    isFeatured: false,
    order: 6,
    category: categoryMap.get("ecommerce")!,
    technologies: pickTechs([
      "Next.js (App Router)",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "next-intl (RTL/LTR)",
      "SSR / ISR & SEO",
    ]),
  },
];

export const SEED_EXPERIENCE: ExperienceItem[] = [
  {
    id: "exp-softkhana",
    company: "SoftKhana",
    roleAr: "مهندس واجهات أمامية",
    roleEn: "Frontend Developer",
    employmentTypeAr: "دوام جزئي",
    employmentTypeEn: "Part-time",
    periodAr: "يناير 2026 – الآن",
    periodEn: "January 2026 – Present",
    locationAr: "القاهرة، مصر",
    locationEn: "Cairo, Egypt",
    projectSlug: "nab-platform",
    projectNames: ["Nab Platform"],
    highlightsAr: [
      "هندسة وتطوير واجهات 4 بوابات متكاملة (B2C، نظام العيادات B2B، سوق الموردين، ولوحة الإدارة).",
      "خدمة أكثر من 10,000 مستخدم نشط مع تحسين سرعة التحميل بنسبة 35%.",
    ],
    highlightsEn: [
      "Architected responsive interfaces across B2C patient portal, B2B clinic SaaS, supplier marketplace, and admin dashboard.",
      "Served 10,000+ active users while improving page load speed by 35% and enforcing RBAC.",
    ],
  },
  {
    id: "exp-future-software",
    company: "Future Software",
    roleAr: "مهندس واجهات أمامية",
    roleEn: "Frontend Developer",
    employmentTypeAr: "دوام كامل",
    employmentTypeEn: "Full-time",
    periodAr: "نوفمبر 2025 – الآن",
    periodEn: "November 2025 – Present",
    locationAr: "القاهرة، مصر",
    locationEn: "Cairo, Egypt",
    projectSlug: "gold-pro",
    projectNames: ["Gold Pro ERP"],
    highlightsAr: [
      "تطوير وتحسين نظام Gold Pro ERP لتجارة وإدارة الذهب عبر فواتير البيع والشراء والمرتجعات والفروع.",
      "تسريع أداء الشاشات وإصلاح الأعطال والربط مع الأنظمة الخارجية.",
    ],
    highlightsEn: [
      "Maintained and scaled Gold Pro ERP for gold trading (invoices, refunds, branches, permissions, reports).",
      "Fixed critical page bottlenecks, built new modules, accelerated UI performance, and integrated external systems.",
    ],
  },
  {
    id: "exp-matrix-clouds",
    company: "Matrix Clouds",
    roleAr: "مهندس واجهات أمامية",
    roleEn: "Frontend Developer",
    employmentTypeAr: "دوام كامل",
    employmentTypeEn: "Full-time",
    periodAr: "نوفمبر 2024 – نوفمبر 2025",
    periodEn: "November 2024 – November 2025",
    locationAr: "القاهرة، مصر",
    locationEn: "Cairo, Egypt",
    projectSlug: "zero-to-hero",
    projectNames: ["Zero To Hero"],
    highlightsAr: [
      "قيادة تطوير الواجهة الأمامية لمنصة Zero To Hero من تصميم المعمارية حتى الإطلاق على Vercel.",
      "تحقيق نتيجة +95 Google Lighthouse وتقليل حجم الـ Bundle بنسبة 25% وزيادة التسجيلات +40%.",
    ],
    highlightsEn: [
      "Led end-to-end frontend development of Zero To Hero from architecture design to Vercel deployment.",
      "Achieved 95+ Google Lighthouse score, reduced bundle size by 25%, and supported a 40% increase in enrollments.",
    ],
  },
  {
    id: "exp-kyanlabs",
    company: "Kyanlabs",
    roleAr: "مهندس واجهات أمامية",
    roleEn: "Frontend Developer",
    employmentTypeAr: "دوام كامل",
    employmentTypeEn: "Full-time",
    periodAr: "نوفمبر 2023 – نوفمبر 2024",
    periodEn: "November 2023 – November 2024",
    locationAr: "القاهرة، مصر",
    locationEn: "Cairo, Egypt",
    projectSlug: "ayadty",
    projectNames: ["Ayadty", "Shops Coupons"],
    highlightsAr: [
      "تطوير Multi-tenant Subdomain Routing وصلاحيات RBAC لأكثر من 50 عيادة في منصة Ayadty (-30% وقت Onboarding).",
      "بناء منصة Shops Coupons من الصفر بـ SSR/SEO وnext-intl (+50% زيارات عضوية لأكثر من 1,000 عرض).",
    ],
    highlightsEn: [
      "Delivered multi-tenant subdomain routing, CMS, and RBAC for 50+ clinics on Ayadty, cutting onboarding time by 30%.",
      "Built Shops Coupons from scratch with SSR/SEO and next-intl, lifting organic traffic by 50% for 1,000+ offers.",
    ],
  },
];

export const SEED_ARCHITECTURE_HIGHLIGHTS: ArchitectureHighlight[] = [
  {
    id: "arch-multitenant",
    eyebrow: "AYADTY & NAB PLATFORM",
    titleAr: "توجيه النطاقات الفرعية وصلاحيات RBAC متعددة البوابات",
    titleEn: "Multi-Tenant Subdomain Routing & 4-Portal RBAC",
    summaryAr:
      "حل مشاكل التوجيه للنطاقات الفرعية للعيادات وعزل سياق كل مستأجر، مع بناء مصفوفة صلاحيات دقيقة تفصل بوابات المرضى والأطباء والمساعدين والموردين والإدارة العليا.",
    summaryEn:
      "Engineered subdomain routing and tenant context isolation alongside granular Role-Based Access Control across patient, doctor, assistant, supplier, and super-admin portals.",
    metrics: [
      { value: "50+", labelAr: "عيادة نشطة", labelEn: "Clinics Live" },
      { value: "10K+", labelAr: "مستخدم نشط", labelEn: "Active Users" },
      { value: "-30%", labelAr: "وقت التشغيل", labelEn: "Onboarding" },
    ],
    patterns: ["Subdomain Routing", "Multi-Portal RBAC", "Full CRUD & CMS"],
  },
  {
    id: "arch-sidr",
    eyebrow: "SIDR PARFUMS",
    titleAr: "متجر متعدد العملات ببنية Config-Driven وPostgreSQL RLS",
    titleEn: "Config-Driven Multi-Currency Storefront & PostgreSQL RLS",
    summaryAr:
      "بناء محرك متجر فاخر يدعم العربية (RTL) والإنجليزية (LTR) وتبديل العملات (EGP/SAR/AED) عبر إعدادات موحدة، مع عزل تام للبيانات عبر Prisma وSupabase Row-Level Security.",
    summaryEn:
      "Built a bilingual (AR RTL / EN LTR) commerce engine with config-driven multi-currency switching (EGP/SAR/AED) and strict data isolation via Prisma ORM and Supabase PostgreSQL RLS.",
    metrics: [
      { value: "RLS", labelAr: "عزل البيانات", labelEn: "Schema Isolation" },
      { value: "AR/EN", labelAr: "دعم RTL أصيل", labelEn: "Native RTL" },
      { value: "3", labelAr: "عملات خليجية ومصرية", labelEn: "Currencies" },
    ],
    patterns: ["PostgreSQL RLS", "Prisma ORM", "Zustand Cart State"],
  },
  {
    id: "arch-perf",
    eyebrow: "SHOPS COUPONS & ZERO TO HERO",
    titleAr: "تحسين الأداء الفائق والـ SSR/SEO على نطاق +1,000 صفحة",
    titleEn: "High-Scale SSR/SEO & Bundle Optimization",
    summaryAr:
      "تطبيق Server-Side Rendering وتقسيم الكود وتقليل حجم الـ Bundle بنسبة 25% مع فهرسة ذكية عبر next-intl للوصول لأداء +95 Lighthouse وزيادة الترافيك العضوي 50%.",
    summaryEn:
      "Implemented SSR/SEO semantic indexing with next-intl and aggressive bundle splitting (-25% bundle size) to sustain sub-second rendering across 1,000+ offers and 95+ Lighthouse scores.",
    metrics: [
      { value: "+50%", labelAr: "زيارات عضوية", labelEn: "Organic Traffic" },
      { value: "-25%", labelAr: "حجم الـ Bundle", labelEn: "Bundle Size" },
      { value: "95+", labelAr: "نتيجة Lighthouse", labelEn: "Lighthouse" },
    ],
    patterns: ["SSR & Metadata SEO", "next-intl", "Bundle Splitting"],
  },
];

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: "svc-ecommerce",
    categoryFilter: "ecommerce",
    titleAr: "المتاجر الإلكترونية المتكاملة",
    titleEn: "E-Commerce Stores",
    descriptionAr:
      "متاجر احترافية تفتح بسرعة وتسهل على عميلك التصفح والشراء في خطوات بسيطة، مع دعم كامل لأسواق مصر والخليج.",
    descriptionEn:
      "Fast, trustworthy online stores designed so customers browse smoothly on mobile and complete purchases without friction.",
    deliverablesAr: [
      "دعم العربية والإنجليزية وتعدد العملات",
      "ربط بوابات الدفع الإلكتروني وشركات الشحن",
      "لوحة تحكم سهلة لإدارة منتجاتك وطلباتك",
    ],
    deliverablesEn: [
      "Bilingual store & multi-currency pricing",
      "Online payment & shipping carrier integration",
      "Simple dashboard to manage products & orders",
    ],
  },
  {
    id: "svc-saas",
    categoryFilter: "saas",
    titleAr: "منصات الأعمال وتطبيقات الويب",
    titleEn: "SaaS & Web Platforms",
    descriptionAr:
      "منصات رقمية وحجوزات متكاملة تدير بها خدماتك، فريقك، وعملاءك من مكان واحد بأعلى درجات الأمان والاستقرار.",
    descriptionEn:
      "Custom web platforms and booking systems that organize your services, team access, and customers cleanly under one roof.",
    deliverablesAr: [
      "حسابات وصلاحيات منفصلة لفريقك وعملائك",
      "أداء مستقر يتحمل آلاف المستخدمين",
      "ربط مباشر مع الإشعارات والمدفوعات",
    ],
    deliverablesEn: [
      "Dedicated portals for staff & customers",
      "Reliable speed as your user base grows",
      "Automated notifications & payment flows",
    ],
  },
  {
    id: "svc-erp",
    categoryFilter: "erp",
    titleAr: "أنظمة الإدارة والمخزون (ERP)",
    titleEn: "Business & ERP Systems",
    descriptionAr:
      "أنظمة تشغيل مصممة لطبيعة شغلك لمتابعة الفروع، المبيعات، الفواتير، وحركة المخزون لحظة بلحظة.",
    descriptionEn:
      "Tailored operations systems built around your workflow to track branches, inventory, invoicing, and daily reports.",
    deliverablesAr: [
      "إدارة الفواتير والمرتجعات وحركة الفروع",
      "تقارير مالية واضحة وصلاحيات للموظفين",
      "ربط سلس مع أنظمة شغلك الحالية",
    ],
    deliverablesEn: [
      "Invoicing, refunds & multi-branch tracking",
      "Clear financial visibility & staff permissions",
      "Smooth sync with your existing workflows",
    ],
  },
  {
    id: "svc-corporate",
    categoryFilter: "all",
    titleAr: "مواقع الشركات وصفحات المبيعات",
    titleEn: "Company Websites & Landing Pages",
    descriptionAr:
      "واجهات رقمية احترافية تبني ثقة عملائك من اللحظة الأولى، وتجهّز حملاتك الإعلانية لتحقيق أكبر عدد من طلبات الواتساب.",
    descriptionEn:
      "Authoritative brand websites and high-converting campaign pages built to win customer trust and drive WhatsApp inquiries.",
    deliverablesAr: [
      "تصميم فاخر يعكس قوة علامتك التجارية",
      "ظهور قوي وموثوق في نتائج بحث جوجل",
      "تحويل مباشر لطلبات العملاء على واتساب",
    ],
    deliverablesEn: [
      "Refined identity tailored to your brand",
      "Clean structure ready for Google search",
      "Direct WhatsApp & lead capture funnels",
    ],
  },
];

export const SEED_PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    titleAr: "فهم نشاطك وتحديد الهدف",
    titleEn: "Discovery & Goal Alignment",
    descriptionAr:
      "نستمع لأهدافك ونفهم عميلك المستهدف لنرسم لك خطة واضحة ومناسبة لميزانيتك قبل البدء.",
    descriptionEn:
      "We align on your business goals and ideal customers to map out a clear, budget-smart launch plan.",
  },
  {
    step: "02",
    titleAr: "تصميم عصري يناسب عملاءك",
    titleEn: "Modern Brand-Matched Design",
    descriptionAr:
      "نجهّز تصميماً مريحاً للعين وسريع الاستخدام على الموبايل يعكس قوة علامتك التجارية ويحفّز على الشراء.",
    descriptionEn:
      "We craft an intuitive, mobile-friendly look tailored to your brand that builds instant trust and sales.",
  },
  {
    step: "03",
    titleAr: "تجهيز مشروعك بالكامل",
    titleEn: "Complete Build & Setup",
    descriptionAr:
      "نبني الموقع أو المتجر بأعلى سرعة وأمان، ونربطه ببوابات الدفع والشحن والواتساب مع لوحة تحكم سهلة.",
    descriptionEn:
      "We build your store or website for top speed and security, connected to payments, shipping, and WhatsApp.",
  },
  {
    step: "04",
    titleAr: "الإطلاق والدعم طوال الأسبوع",
    titleEn: "Launch & 7-Day Support",
    descriptionAr:
      "مراجعة شاملة قبل الإطلاق، تدريب عملي على إدارة مشروعك، وفريق دعم فني متواجد معك طوال الأسبوع.",
    descriptionEn:
      "Full pre-launch testing, hands-on management walkthrough, and responsive support available 7 days a week.",
  },
];

export const SEED_TESTIMONIALS: TestimonialDTO[] = [
  {
    id: "seed-testimonial-1",
    clientName: "أحمد المنصور — Ahmed Al-Mansour",
    roleAr: "مؤسس علامة عطور — الرياض",
    roleEn: "Luxury Fragrance Founder — Riyadh",
    contentAr:
      "سرعة المتجر على الموبايل وتجربة الشراء بالريال والدرهم والجنيه رفعت مبيعاتنا من أول أسبوع. فريق متعاون جداً في كل تفصيلة.",
    contentEn:
      "The store opens instantly on mobile, and seamless SAR/AED/EGP switching lifted our conversions from week one. Very responsive team.",
    avatar: null,
    isVisible: true,
    projectId: null,
  },
  {
    id: "seed-testimonial-2",
    clientName: "كريم الشناوي — Karim El-Shenawy",
    roleAr: "مدير مبيعات وتجارة إلكترونية — القاهرة",
    roleEn: "E-Commerce Operations Lead — Cairo",
    contentAr:
      "الالتزام بموعد التسليم ووضوح لوحة التحكم خلّى فريق المبيعات يدير الطلبات اليومية بكل سهولة من غير أي تعقيد.",
    contentEn:
      "On-time delivery and a crystal-clear order dashboard made it effortless for our sales team to manage daily orders without friction.",
    avatar: null,
    isVisible: true,
    projectId: null,
  },
  {
    id: "seed-testimonial-3",
    clientName: "سارة العتيبي — Sara Al-Otaibi",
    roleAr: "مؤسسة متجر أزياء — جدة",
    roleEn: "Boutique Brand Founder — Jeddah",
    contentAr:
      "التصميم طلع أفخم مما توقعنا ويعكس قيمة البراند فعلاً. أي تعديل احتجناه بعد الإطلاق تم تنفيذه في نفس اليوم.",
    contentEn:
      "The final look exceeded our expectations and truly reflects our brand value. Any post-launch tweak we requested was handled the same day.",
    avatar: null,
    isVisible: true,
    projectId: null,
  },
  {
    id: "seed-testimonial-4",
    clientName: "د. طارق عبدالعزيز — Dr. Tarek Abdelaziz",
    roleAr: "مدير مركز طبي متخصص — الإسكندرية",
    roleEn: "Medical Center Director — Alexandria",
    contentAr:
      "تنظيم الحجوزات والتواصل السريع مع المرضى عبر واتساب وفر علينا ساعات شغل يومياً ورفع ثقة المراجعين في المركز.",
    contentEn:
      "Streamlined patient booking and direct WhatsApp coordination saved our reception hours every day and built immediate patient trust.",
    avatar: null,
    isVisible: true,
    projectId: null,
  },
  {
    id: "seed-testimonial-5",
    clientName: "خالد النعيمي — Khaled Al-Nuaimi",
    roleAr: "شريك مؤسس في شركة خدمات تجارية — دبي",
    roleEn: "Co-Founder, Commercial Services — Dubai",
    contentAr:
      "تجربة احترافية من أول مكالمة وحتى الدعم بعد التسليم. الموقع سريع، واضح بالعربي والإنجليزي، ويجيب طلبات عملاء بشكل مستمر.",
    contentEn:
      "Professional experience from the first discovery call to post-launch support. Fast in both Arabic and English, and brings steady leads.",
    avatar: null,
    isVisible: true,
    projectId: null,
  },
];

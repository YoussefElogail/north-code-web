export const siteConfig = {
  brand: {
    nameEn: "North Code",
    nameAr: "نورث كود",
    taglineAr: "بوصلتك للنمو الرقمي",
    taglineEn: "Your Digital North Star",
    descriptorEn: "Digital Solutions & Web Development",
    descriptorAr: "حلول رقمية وبناء مواقع وتطبيقات احترافية",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://northcode.studio",
    logoPrimary: "/brand/north-code-logo-primary.png",
    avatarBadge: "/brand/north-code-avatar-badge.png",
    ogImage: "/brand/north-code-facebook-cover.png",
  },
  agency: {
    whatsappDisplay: "+20 11 3363 7728",
    whatsappDigits: "201133637728",
    email:
      process.env.NORTHCODE_BUSINESS_EMAIL ||
      "youssef.elogail.business@gmail.com",
    locationAr: "مصر والخليج",
    locationEn: "Egypt & GCC",
    socials: {
      facebook: "https://www.facebook.com/northcode.eg",
      instagram: "https://www.instagram.com/northcode.eg/",
      messenger: "https://m.me/1456991924174521",
      linkedin: "https://www.linkedin.com/in/youssef-el-ogail",
      github: "https://github.com/YoussefElogail",
    },
  },
  personal: {
    fullNameEn: "Youssef Mohamed El-Ogail",
    fullNameAr: "يوسف محمد العجيل",
    titleEn: "Frontend & Full-Stack Engineer",
    titleAr: "مهندس واجهات أمامية و Full-Stack",
    phoneDisplay: "+20 11 50781257",
    whatsappDigits: "201150781257",
    email: process.env.PERSONAL_RECRUITER_EMAIL || "youssef.elogail0@gmail.com",
    locationEn: "Nasr City, Cairo, Egypt",
    locationAr: "مدينة نصر، القاهرة، مصر",
    linkedin: "https://www.linkedin.com/in/youssef-el-ogail",
    github: "https://github.com/YoussefElogail",
    cvPath: "/cv/youssef-elogail-cv.pdf",
  },
} as const;

import {
  allProducts,
  PRICING_POLICY,
  searchProductsData,
  getProductDetailsData,
  compareProductsData,
  recommendProductsData,
  listCategoriesData,
  getCompanyInfoData,
  findProductExactOrFuzzy,
  toProductSummaryCard,
  extractSearchTokens,
  type AssistantCardPayload,
  type SupportedLanguage,
  type ProductDetailPayload,
} from "@/lib/ai/knowledge";

export interface LocalAssistantResponse {
  text: string;
  cards?: AssistantCardPayload;
  language: SupportedLanguage;
}

const MARATHI_MARKERS = [
  "आहे",
  "आहेत",
  "काय",
  "तुमचा",
  "तुमचे",
  "तुमची",
  "मला",
  "आम्हाला",
  "पाहिजे",
  "माहिती",
  "पत्ता",
  "संपर्क",
  "किंमत",
  "सांगा",
  "दाखवा",
  "कोठे",
  "कुठे",
  "कसा",
  "कशी",
  "कसे",
  "आणि",
  "बद्दल",
  "शाळा",
  "कचरा",
  "मदत",
  "द्या",
  "करा",
  "उत्पादने",
];

const HINGLISH_MARKERS = [
  "kya",
  "hai",
  "hain",
  "chahiye",
  "kimat",
  "keemat",
  "daam",
  "bhav",
  "kitna",
  "kitni",
  "kitne",
  "batao",
  "bataiye",
  "bataye",
  "dikhao",
  "kahan",
  "kaise",
  "kaisa",
  "humko",
  "hame",
  "mujhe",
  "aapka",
  "aapke",
  "aapki",
  "konsa",
  "kaunsa",
  "ke liye",
  "liye",
  "wala",
  "wali",
  "wale",
  "banate",
  "milega",
  "milta",
  "bhejo",
  "jankari",
  "mahiti",
  "sampark",
  "ahe",
  "aahe",
  "mala",
  "amhala",
  "tumche",
  "tumcha",
  "pahije",
  "sanga",
  "dakhva",
  "aur",
  "mera",
  "apna",
  "bare me",
  "baare me",
];

export function detectLanguage(
  text: string,
  preferred?: SupportedLanguage
): SupportedLanguage {
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  if (hasDevanagari) {
    const marathiScore = MARATHI_MARKERS.filter((m) => text.includes(m)).length;
    if (marathiScore >= 2) return "mr";
    // Single distinct Marathi word that doesn't occur in Hindi
    if (/(आहे|तुमचा|तुमचे|तुमची|पाहिजे|कुठे|कोठे|सांगा|दाखवा|आणि|बद्दल|मला|उत्पादने|पत्ता)/.test(text)) {
      return "mr";
    }
    return "hi";
  }

  const lower = ` ${text.toLowerCase().replace(/[?!.,;:()]/g, " ")} `;
  let hinglishHits = 0;
  for (const m of HINGLISH_MARKERS) {
    if (m.includes(" ")) {
      if (lower.includes(` ${m} `)) hinglishHits += 2;
    } else if (lower.includes(` ${m} `)) {
      hinglishHits += 1;
    }
  }
  if (hinglishHits >= 1) return "hinglish";

  if (preferred) return preferred;
  return "en";
}

function getLatestUserText(
  messages: Array<{ role: string; parts?: Array<{ type: string; text?: string }>; content?: string }>
): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user") continue;
    if (Array.isArray(m.parts)) {
      const txt = m.parts
        .filter((p) => p.type === "text" && typeof p.text === "string")
        .map((p) => p.text)
        .join(" ")
        .trim();
      if (txt) return txt;
    }
    if (typeof m.content === "string" && m.content.trim()) {
      return m.content.trim();
    }
  }
  return "";
}

function L(
  lang: SupportedLanguage,
  en: string,
  hi: string,
  mr: string,
  hinglish: string
): string {
  if (lang === "hi") return hi;
  if (lang === "mr") return mr;
  if (lang === "hinglish") return hinglish;
  return en;
}

function formatProductDetailText(
  p: ProductDetailPayload,
  lang: SupportedLanguage,
  options: { includePrice?: boolean; focusQuery?: string } = {}
): string {
  const lines: string[] = [];

  // Header
  lines.push(`**${p.name}** (${p.category})`);

  // If user asked about specific attributes (range, motor power, capacity, voltage, etc.), highlight them first!
  if (options.focusQuery) {
    const fq = options.focusQuery.toLowerCase();
    const specHits = p.specs.filter((s) => {
      const labelL = s.label.toLowerCase();
      if (/range|km|mileage|distance/.test(fq) && /range|km|distance/.test(labelL)) return true;
      if (/motor|hp|kw|power/.test(fq) && /motor|power|hp|watt|pv/.test(labelL)) return true;
      if (/capacity|kg|ton|volume|size|output/.test(fq) && /capacity|volume|output|size|station|seating/.test(labelL)) return true;
      if (/dimension|height|width|length|weight/.test(fq) && /dimension|height|width|length|weight|thickness/.test(labelL)) return true;
      if (/voltage|phase|supply|electric|fuel|battery|charging/.test(fq) && /voltage|phase|power|supply|fuel|battery|charg|heating/.test(labelL)) return true;
      if (/temp|temperature|degree/.test(fq) && /temp/.test(labelL)) return true;
      if (/material|body|steel/.test(fq) && /material|body|chassis|drum|construction|enclosure/.test(labelL)) return true;
      if (/warranty|guarantee/.test(fq) && /warranty|guarantee/.test(labelL)) return true;
      if (/speed|rpm/.test(fq) && /speed|rpm/.test(labelL)) return true;
      if (/time|cycle|hour/.test(fq) && /time|cycle|process/.test(labelL)) return true;
      if (/payment|upi|coin/.test(fq) && /payment|access/.test(labelL)) return true;
      return false;
    });

    if (specHits.length > 0) {
      lines.push(
        "",
        L(
          lang,
          "**Key Answer from Specifications:**",
          "**स्पेसिफिकेशन के अनुसार मुख्य जानकारी:**",
          "**स्पेसिफिकेशननुसार मुख्य माहिती:**",
          "**Specifications ke hisab se main answer:**"
        )
      );
      for (const s of specHits) {
        lines.push(`- **${s.label}:** ${s.value}`);
      }
    }
  }

  lines.push("", p.description.split("\n\n")[0]);

  if (p.specs.length > 0) {
    lines.push(
      "",
      L(
        lang,
        "**Technical Specifications:**",
        "**तकनीकी स्पेसिफिकेशन:**",
        "**तांत्रिक स्पेसिफिकेशन्स:**",
        "**Technical Specifications:**"
      )
    );
    for (const s of p.specs.slice(0, 10)) {
      lines.push(`- **${s.label}:** ${s.value}`);
    }
    if (p.specs.length > 10) {
      lines.push(`- *+${p.specs.length - 10} more specs available on the product page.*`);
    }
  }

  if (p.features.length > 0) {
    lines.push(
      "",
      L(lang, "**Key Features:**", "**मुख्य विशेषताएँ:**", "**प्रमुख वैशिष्ट्ये:**", "**Key Features:**")
    );
    for (const f of p.features.slice(0, 6)) {
      lines.push(`- ${f}`);
    }
  }

  if (p.certifications.length > 0) {
    lines.push(
      "",
      `**${L(lang, "Certifications", "प्रमाणपत्र", "प्रमाणपत्रे", "Certifications")}:** ${p.certifications.slice(0, 8).join(", ")}`
    );
  }

  if (options.includePrice !== false) {
    lines.push(
      "",
      L(
        lang,
        `**Pricing:** ${PRICING_POLICY}`,
        `**कीमत:** ऑर्डर स्पेसिफिकेशन के अनुसार कीमत अनुरोध पर (MOQ: 1 यूनिट)।`,
        `**किंमत:** ऑर्डर स्पेसिफिकेशननुसार किंमत विनंतीवर उपलब्ध (MOQ: 1 युनिट).`,
        `**Price:** Price on Request as per order specifications (MOQ: 1 Unit).`
      )
    );
  }

  if (p.brochureUrl) {
    lines.push(
      L(
        lang,
        `📄 [Download Brochure PDF](${p.brochureUrl}) | [View Product Page](${p.url})`,
        `📄 [ब्रोशर PDF डाउनलोड करें](${p.brochureUrl}) | [प्रोडक्ट पेज देखें](${p.url})`,
        `📄 [ब्रोशर PDF डाउनलोड करा](${p.brochureUrl}) | [प्रॉडक्ट पेज पहा](${p.url})`,
        `📄 [Brochure PDF download karein](${p.brochureUrl}) | [Product page dekhein](${p.url})`
      )
    );
  } else {
    lines.push(
      L(
        lang,
        `[View Full Product Page](${p.url})`,
        `[पूरा प्रोडक्ट पेज देखें](${p.url})`,
        `[संपूर्ण प्रॉडक्ट पेज पहा](${p.url})`,
        `[Full product page dekhein](${p.url})`
      )
    );
  }

  return lines.join("\n");
}

function tryExtractComparisonProducts(query: string): string[] {
  const cleaned = query
    .replace(/\b(compare|difference between|difference|tulna|fark|which is better|better|between)\b/gi, "")
    .replace(/(तुलना|फरक|फर्क|अंतर|मध्ये|बीच|करा|करें|बताओ|सांगा)/g, "")
    .trim();

  const parts = cleaned
    .split(/\s+(?:vs\.?|versus|and|or|aur|ani|या|और|आणि)\s+|,\s*/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);

  const unique: string[] = [];
  const seenSlugs = new Set<string>();

  for (const part of parts) {
    const matched = findProductExactOrFuzzy(part);
    if (matched && !seenSlugs.has(matched.slug)) {
      seenSlugs.add(matched.slug);
      unique.push(matched.slug);
    }
  }

  // Fallback: try finding multiple product names mentioned directly
  if (unique.length < 2) {
    const hits = searchProductsData(query, undefined, 3);
    for (const h of hits.results) {
      if (!seenSlugs.has(h.slug)) {
        seenSlugs.add(h.slug);
        unique.push(h.slug);
      }
      if (unique.length >= 3) break;
    }
  }

  return unique;
}

export function runLocalAssistant(
  messages: Array<{ role: string; parts?: Array<{ type: string; text?: string }>; content?: string }>,
  options: { currentProductSlug?: string; preferredLanguage?: SupportedLanguage } = {}
): LocalAssistantResponse {
  const query = getLatestUserText(messages);
  const lang = detectLanguage(query, options.preferredLanguage);
  const lower = query.toLowerCase();

  // 1. Greeting / empty
  if (
    !query ||
    /^(hi|hello|hey|hii|helo|namaste|namaskar|good morning|good afternoon|good evening|help|start|नमस्ते|नमस्कार|हॅलो|हेलो)[\s!.,?]*$/i.test(
      query.trim()
    )
  ) {
    const activeProduct = options.currentProductSlug
      ? getProductDetailsData(options.currentProductSlug)
      : null;

    const greeting = L(
      lang,
      `Hello! I am **iRA Assistant** for iRA Synergy Private Limited. I can help you with:\n- Product specifications, features & PDF brochures (44+ products)\n- Side-by-side product comparisons\n- Recommendations for hospitals, schools, municipalities, hotels, CSR & parks\n- Pricing enquiries & company details (GeM, certifications, contact)\n\n${
        activeProduct
          ? `I see you're viewing **${activeProduct.name}** — feel free to ask about its specs, brochure, or a quote!`
          : "What would you like to know today?"
      }`,
      `नमस्ते! मैं **iRA Assistant** हूँ (iRA Synergy Private Limited)। मैं आपकी मदद कर सकता हूँ:\n- प्रोडक्ट स्पेसिफिकेशन, फीचर्स और PDF ब्रोशर (44+ प्रोडक्ट्स)\n- दो या अधिक प्रोडक्ट्स की तुलना\n- अस्पताल, स्कूल, नगर पालिका, होटल, CSR और पार्क के लिए सुझाव\n- कोटेशन, संपर्क जानकारी और प्रमाणपत्र\n\nआज आप किस प्रोडक्ट के बारे में जानना चाहते हैं?`,
      `नमस्कार! मी **iRA Assistant** आहे (iRA Synergy Private Limited). मी तुम्हाला मदत करू शकतो:\n- प्रॉडक्ट स्पेसिफिकेशन्स, वैशिष्ट्ये आणि PDF ब्रोशर (44+ उत्पादने)\n- उत्पादनांची तुलना\n- रुग्णालय, शाळा, नगरपालिका, हॉटेल, CSR आणि उद्यानासाठी योग्य शिफारसी\n- कोटेशन, संपर्क माहिती आणि प्रमाणपत्रे\n\nआज तुम्हाला कशाबद्दल माहिती हवी आहे?`,
      `Namaste! Main **iRA Assistant** hoon (iRA Synergy Private Limited). Main aapki help kar sakta hoon:\n- Product specs, features aur PDF brochures (44+ products)\n- Products ka side-by-side comparison\n- Hospital, school, municipality, hotel, CSR aur parks ke liye best recommendation\n- Quote / enquiry aur company details (GeM, certifications, contact)\n\nAaj aap kis product ke baare mein jaanna chahte hain?`
    );

    return {
      text: greeting,
      language: lang,
      cards: activeProduct ? { products: [activeProduct] } : undefined,
    };
  }

  // Intent detectors
  const isPricing =
    /\b(price|cost|rate|quote|quotation|enquiry|inquiry|buy|order|purchase|pricing|budget|moq|kimat|keemat|daam|bhav|paisa|rupee|rs)\b|(कीमत|दाम|भाव|कोटेशन|ऑर्डर|खरीद|किंमत|दर|खर्च)/i.test(
      query
    );
  const isCompare =
    /\b(compare|vs\.?|versus|difference|tulna|fark|farq)\b|(तुलना|फरक|फर्क|अंतर)/i.test(
      query
    );
  const isCompanyOrContact =
    /\b(address|location|office|where are you|phone|number|contact|email|mail|whatsapp|gst|gstin|pan|founded|established|director|founder|team|ceo|md|owner|gem|certified|certification|certifications|iso|cpcb|mpcb|projects|clients|about company|about ira|who are you|pata|patta|sampark|malik)\b|(पता|पत्ता|ऑफिस|फोन|नंबर|संपर्क|ईमेल|व्हाट्सएप|जीएसटी|सर्टिफिकेट|प्रमाणपत्र|कंपनी|टीम|प्रोजेक्ट|कुठे|कोठे|कहाँ|कहां)/i.test(
      query
    );
  const isCategories =
    /\b(all products|show all|what do you make|what do you sell|categories|category|solutions|catalog|catalogue|list products|product list|kya banate|kya milta|kon kon|kaun kaun)\b|(सभी प्रोडक्ट|सारे प्रोडक्ट|क्या बनाते|कौन-कौन|कौन कौन|उत्पादने|यादी|कैटलॉग|कॅटलॉग)/i.test(
      query
    );
  const isRecommend =
    /\b(recommend|suggest|best for|which machine|which product|suitable for|need for|looking for|kg\/day|kg per day|tons?\/day|hospital|clinic|school|college|hotel|restaurant|canteen|municipality|municipal|corporation|gram panchayat|csr|society|park|chahiye|pahije|konsa|kaunsa|sujhav)\b|(सुझाव|शिफारस|सबसे अच्छा|चाहिए|पाहिजे|अस्पताल|हॉस्पिटल|स्कूल|शाळा|नगरपालिका|महानगरपालिका|होटल)/i.test(
      query
    );
  const isBrochure = /\b(brochure|pdf|catalogue|catalog|download|manual)\b|(ब्रोशर|पीडीएफ|डाउनलोड)/i.test(query);
  const isSpecQuestion =
    /\b(spec|specs|specification|specifications|feature|features|capacity|power|motor|voltage|range|speed|dimension|weight|material|warranty|charging|temperature|temp|rpm|size|details?|tell me about|this product|it|its|iska|iski|yeh|ye|tyachi|hachi)\b|(स्पेसिफिकेशन|फीचर|क्षमता|वजन|आकार|विवरण|माहिती|याची|तिची|इसका|इसकी)/i.test(
      query
    );

  const isDeictic =
    /\b(this product|this machine|this unit|this|it|its|iska|iski|iske|yeh|ye|yaachi|yaache|tyachi|hachi)\b|(इसके|इसकी|इसका|याचे|याची|हा)/i.test(
      query
    );

  // Detect explicit product match in query
  const currentContextProduct = options.currentProductSlug
    ? getProductDetailsData(options.currentProductSlug)
    : null;
  const matchedInQuery =
    currentContextProduct && isDeictic ? undefined : findProductExactOrFuzzy(query);
  const activeProduct = matchedInQuery
    ? getProductDetailsData(matchedInQuery.slug)
    : isSpecQuestion || isPricing || isBrochure || isDeictic
    ? currentContextProduct
    : null;

  const hasExactProductName = matchedInQuery
    ? query.toLowerCase().includes(matchedInQuery.name.toLowerCase().slice(0, Math.min(14, matchedInQuery.name.length)))
    : false;

  // 2. Comparison intent
  if (isCompare) {
    const compareSlugs = tryExtractComparisonProducts(query);
    if (compareSlugs.length >= 2) {
      const comparison = compareProductsData(compareSlugs);
      if (comparison) {
        const names = comparison.products.map((p) => `**${p.name}**`).join(" vs ");
        return {
          language: lang,
          text: L(
            lang,
            `Here is a side-by-side comparison of ${names}:\n\n**Pricing:** ${PRICING_POLICY}\n\nWant a custom recommendation or quote? Tap **Request Quote** below or message us on WhatsApp (+91 74993 24994).`,
            `यहाँ ${names} की तुलना दी गई है:\n\n**कीमत:** ऑर्डर स्पेसिफिकेशन के अनुसार कीमत अनुरोध पर (MOQ: 1 यूनिट)।\n\nयदि आप कोटेशन चाहते हैं तो नीचे **Request Quote** फॉर्म भरें या WhatsApp (+91 74993 24994) करें।`,
            `${names} यांची तुलना खालीलप्रमाणे आहे:\n\n**किंमत:** ऑर्डर स्पेसिफिकेशननुसार किंमत विनंतीवर (MOQ: 1 युनिट).\n\nकोटेशनसाठी खालील फॉर्म भरा किंवा WhatsApp (+91 74993 24994) करा.`,
            `Yahan ${names} ka side-by-side comparison hai:\n\n**Price:** Price on Request as per order specifications (MOQ: 1 Unit).\n\nQuote chahiye toh neeche **Request Quote** form bhar dein ya WhatsApp (+91 74993 24994) karein.`
          ),
          cards: {
            comparison,
            whatsappText: `Hi iRA Synergy, I would like to compare and get a quote for: ${comparison.products
              .map((p) => p.name)
              .join(", ")}`,
          },
        };
      }
    }
  }

  // 3. Company info / contact / address / certifications / projects
  if (isCompanyOrContact && !matchedInQuery) {
    const info = getCompanyInfoData(query);
    const wantsCerts = /certif|iso|cpcb|mpcb|gem|nabl|ce|सर्टिफिकेट|प्रमाणपत्र/i.test(query);
    const wantsProjects = /project|client|delivered|case|प्रोजेक्ट|क्लाइंट/i.test(query);
    const wantsTeam = /director|founder|team|ceo|md|owner|टीम|डायरेक्टर/i.test(query);

    const lines: string[] = [`**${info.name}** — *${info.tagline}*`];

    if (wantsCerts) {
      lines.push(
        "",
        L(lang, "**Certifications & Registrations:**", "**प्रमाणपत्र और पंजीकरण:**", "**प्रमाणपत्रे आणि नोंदणी:**", "**Certifications & Registrations:**"),
        info.certifications.join(" • "),
        "",
        `**Platforms:** ${info.platforms.join(", ")}`
      );
    } else if (wantsProjects) {
      lines.push(
        "",
        L(lang, "**Flagship Projects Delivered:**", "**प्रमुख प्रोजेक्ट्स:**", "**प्रमुख प्रकल्प:**", "**Flagship Projects:**")
      );
      for (const pr of info.flagshipProjects) {
        lines.push(`- **${pr.title}** (${pr.location}) — ${pr.client}`);
      }
    } else if (wantsTeam) {
      lines.push("", L(lang, "**Leadership:**", "**नेतृत्व:**", "**नेतृत्व:**", "**Leadership:**"));
      for (const d of info.directors) {
        lines.push(`- **${d.name}** — ${d.title}`);
      }
      lines.push("", L(lang, "**Key Team:**", "**प्रमुख टीम:**", "**मुख्य टीम:**", "**Key Team:**"));
      for (const t of info.team) {
        lines.push(`- **${t.name}** — ${t.role}`);
      }
    } else {
      lines.push(
        "",
        L(
          lang,
          `- **Address:** ${info.address}\n- **Phone / WhatsApp:** ${info.phone}\n- **Additional Numbers:** ${info.additionalPhones.join(", ")}\n- **Email:** ${info.email}\n- **Website:** ${info.website}\n- **GSTIN:** ${info.gstin} | **PAN:** ${info.pan}\n- **Founded:** ${info.founded} | **Team:** ${info.employees}\n- **Platforms:** ${info.platforms.join(", ")}`,
          `- **पता:** ${info.address}\n- **फ़ोन / WhatsApp:** ${info.phone}\n- **अन्य नंबर:** ${info.additionalPhones.join(", ")}\n- **ईमेल:** ${info.email}\n- **वेबसाइट:** ${info.website}\n- **GSTIN:** ${info.gstin} | **PAN:** ${info.pan}\n- **स्थापना:** ${info.founded} | **टीम:** ${info.employees}\n- **प्लेटफ़ॉर्म:** ${info.platforms.join(", ")}`,
          `- **पत्ता:** ${info.address}\n- **फोन / WhatsApp:** ${info.phone}\n- **इतर नंबर:** ${info.additionalPhones.join(", ")}\n- **ईमेल:** ${info.email}\n- **वेबसाइट:** ${info.website}\n- **GSTIN:** ${info.gstin} | **PAN:** ${info.pan}\n- **स्थापना:** ${info.founded} | **टीम:** ${info.employees}\n- **प्लॅटफॉर्म्स:** ${info.platforms.join(", ")}`,
          `- **Address:** ${info.address}\n- **Phone / WhatsApp:** ${info.phone}\n- **Other Numbers:** ${info.additionalPhones.join(", ")}\n- **Email:** ${info.email}\n- **Website:** ${info.website}\n- **GSTIN:** ${info.gstin} | **PAN:** ${info.pan}\n- **Founded:** ${info.founded} | **Team:** ${info.employees}\n- **Platforms:** ${info.platforms.join(", ")}`
        )
      );
    }

    return {
      language: lang,
      text: lines.join("\n"),
      cards: {
        openEnquiry: /contact|quote|call|email|संपर्क|कोटेशन/i.test(query),
        whatsappText: "Hi iRA Synergy, I would like to connect with your team.",
      },
    };
  }

  // 4. Categories / All products listing (also check if asking about a specific category like "waste management")
  if (isCategories || (searchProductsData(query, undefined, 6).totalMatches > 0 && /वेस्ट मैनेजमेंट|waste management|smart city|renewable energy|public health|fitness|education/i.test(query) && !matchedInQuery)) {
    const catData = listCategoriesData();
    const matchedCat = catData.categories.find((c) =>
      lower.includes(c.name.toLowerCase()) ||
      (c.name === "Waste Management" && /वेस्ट|कचरा|kachra/.test(query)) ||
      (c.name === "Renewable Energy" && /solar|सोलर|सौर/.test(query)) ||
      (c.name === "Public Health" && /health|hygiene|toilet|sanitation/.test(query)) ||
      (c.name === "Fitness" && /gym|fitness|जिम/.test(query))
    );

    if (matchedCat) {
      const catHits = searchProductsData("", matchedCat.name, 6);
      const lines = [
        L(
          lang,
          `Here are our **${matchedCat.name}** products (${catHits.totalMatches} total):`,
          `यहाँ हमारे **${matchedCat.name}** प्रोडक्ट्स हैं (कुल ${catHits.totalMatches}):`,
          `आमची **${matchedCat.name}** उत्पादने खालीलप्रमाणे आहेत (एकूण ${catHits.totalMatches}):`,
          `Yahan hamare **${matchedCat.name}** products hain (total ${catHits.totalMatches}):`
        ),
        "",
        ...catHits.results.map((r) => `- **${r.name}**`),
        "",
        L(
          lang,
          `Ask about any product above for full specs & PDF brochure, or request a quote!`,
          `किसी भी प्रोडक्ट के स्पेसिफिकेशन, ब्रोशर या कोटेशन के लिए उसका नाम पूछें!`,
          `कोणत्याही उत्पादनाचे स्पेसिफिकेशन्स, ब्रोशर किंवा कोटेशनसाठी त्याचे नाव विचारा!`,
          `Kisi bhi product ka naam poochhein full specs, brochure ya quote ke liye!`
        ),
      ];
      return {
        language: lang,
        text: lines.join("\n"),
        cards: { products: catHits.results },
      };
    }

    const lines = [
      L(
        lang,
        `iRA Synergy offers **${catData.totalProducts} engineered products** across 6 categories:`,
        `iRA Synergy **6 कैटेगरी में ${catData.totalProducts} प्रोडक्ट्स** बनाती है:`,
        `iRA Synergy **6 विभागांमध्ये ${catData.totalProducts} उत्पादने** पुरवते:`,
        `iRA Synergy **6 categories mein ${catData.totalProducts} products** offer karti hai:`
      ),
      "",
      ...catData.categories
        .filter((c) => c.count > 0)
        .map(
          (c) =>
            `- **${c.name}** (${c.count}): ${c.examples.map((e) => e.name).slice(0, 3).join(", ")}`
        ),
      "",
      L(
        lang,
        "Ask about any product name, category, or tell me your requirement (e.g., *'Hospital with 50 kg/day medical waste'*).",
        "किसी भी प्रोडक्ट का नाम पूछें या अपनी ज़रूरत बताएं (जैसे *'अस्पताल के लिए वेस्ट मशीन'*)।",
        "कोणत्याही उत्पादनाचे नाव विचारा किंवा तुमची गरज सांगा (उदा. *'शाळेसाठी लॅब'*).",
        "Kisi bhi product ka naam poochhein ya apni requirement batayein (jaise *'Hospital ke liye incinerator'*)."
      ),
    ];

    return {
      language: lang,
      text: lines.join("\n"),
      cards: {
        products: allProducts.slice(0, 4).map(toProductSummaryCard),
      },
    };
  }

  // 5. Pricing / Quote enquiry with optional matched product
  if (isPricing) {
    if (activeProduct) {
      const detail = formatProductDetailText(activeProduct, lang, {
        includePrice: true,
        focusQuery: query,
      });
      return {
        language: lang,
        text: `${detail}\n\n${L(
          lang,
          "Please fill out the quick enquiry form below and our team (`info@irasynergy.com`) will send you a tailored quotation.",
          "कृपया नीचे दिया गया क्विक इंक्वायरी फॉर्म भरें, हमारी टीम (`info@irasynergy.com`) आपको कोटेशन भेज देगी।",
          "कृपया खालील चौकशी फॉर्म भरा; आमची टीम (`info@irasynergy.com`) तुम्हाला कोटेशन पाठवेल.",
          "Neeche diya gaya quick enquiry form bhar dein — hamari team (`info@irasynergy.com`) aapko quotation bhej degi."
        )}`,
        cards: {
          products: [activeProduct],
          openEnquiry: true,
          enquiryProduct: activeProduct.name,
          whatsappText: `Hi iRA Synergy, I would like a quotation for ${activeProduct.name}.`,
        },
      };
    }

    return {
      language: lang,
      text: L(
        lang,
        `All iRA Synergy products follow **${PRICING_POLICY}** Final pricing depends on capacity, customization, GST, and delivery location.\n\nFill out the quick form below to receive a formal quotation from **info@irasynergy.com**, or message us on WhatsApp at **+91 74993 24994**.`,
        `iRA Synergy के सभी प्रोडक्ट्स की **कीमत ऑर्डर स्पेसिफिकेशन के अनुसार अनुरोध पर (MOQ: 1 यूनिट)** तय होती है।\n\nनीचे दिया गया फॉर्म भरें, हमारी टीम **info@irasynergy.com** से आपको कोटेशन भेजेगी, या **+91 74993 24994** पर WhatsApp करें।`,
        `iRA Synergy च्या सर्व उत्पादनांची **किंमत ऑर्डर स्पेसिफिकेशननुसार विनंतीवर (MOQ: 1 युनिट)** दिली जाते.\n\nकोटेशनसाठी खालील फॉर्म भरा (**info@irasynergy.com**) किंवा **+91 74993 24994** वर WhatsApp करा.`,
        `iRA Synergy ke sabhi products ka **Price on Request as per order specifications (MOQ: 1 Unit)** hota hai — final rate capacity, customization aur delivery location par depend karta hai.\n\nNeeche quick form bhar dein quotation ke liye (**info@irasynergy.com**) ya WhatsApp karein **+91 74993 24994**.`
      ),
      cards: {
        openEnquiry: true,
        whatsappText: "Hi iRA Synergy, I would like to request a product quotation.",
      },
    };
  }

  // 6. Recommendation intent (sector/use-case/capacity) — run BEFORE single-product fuzzy fallback
  if (isRecommend && !hasExactProductName && !isDeictic) {
    const rec = recommendProductsData({ useCase: query });
    if (rec.recommendations.length > 0) {
      const intro = L(
        lang,
        `Based on your requirement, here are the best **iRA Synergy** recommendations:\n\n${rec.rationale}`,
        `आपकी ज़रूरत के अनुसार, **iRA Synergy** के ये प्रोडक्ट्स सबसे उपयुक्त हैं:\n\n${rec.rationale}`,
        `तुमच्या गरजेनुसार **iRA Synergy** ची ही सर्वोत्तम उत्पादने आहेत:\n\n${rec.rationale}`,
        `Aapki requirement ke hisab se ye **iRA Synergy** ke best products hain:\n\n${rec.rationale}`
      );
      const list = rec.recommendations
        .map((r) => `- **${r.name}** (${r.category})`)
        .join("\n");
      const outro = L(
        lang,
        `\n\n**Pricing:** ${PRICING_POLICY} Ask about any product above for full specs & PDF brochures.`,
        `\n\n**कीमत:** ऑर्डर स्पेसिफिकेशन के अनुसार अनुरोध पर (MOQ: 1 यूनिट)। किसी भी प्रोडक्ट के पूरे स्पेसिफिकेशन के लिए उसका नाम पूछें।`,
        `\n\n**किंमत:** ऑर्डर स्पेसिफिकेशननुसार विनंतीवर (MOQ: 1 युनिट). सविस्तर स्पेसिफिकेशन्ससाठी उत्पादनाचे नाव विचारा.`,
        `\n\n**Price:** Price on Request as per order specifications (MOQ: 1 Unit). Kisi bhi product ke full specs ke liye uska naam poochhein!`
      );
      return {
        language: lang,
        text: `${intro}\n\n${list}${outro}`,
        cards: {
          products: rec.recommendations,
          openEnquiry: true,
          whatsappText: `Hi iRA Synergy, I need a recommendation for: ${query}`,
        },
      };
    }
  }

  // 7. Specific product matched directly
  if (activeProduct && (matchedInQuery || isSpecQuestion || isBrochure || isDeictic)) {
    return {
      language: lang,
      text: formatProductDetailText(activeProduct, lang, {
        includePrice: true,
        focusQuery: query,
      }),
      cards: {
        products: [activeProduct],
        whatsappText: `Hi iRA Synergy, I have a question about ${activeProduct.name}.`,
      },
    };
  }

  // 8. General product search fallback
  const search = searchProductsData(query, undefined, 4);
  if (search.results.length > 0) {
    const lines = [
      L(
        lang,
        `I found **${search.totalMatches}** matching iRA Synergy product(s):`,
        `मुझे **${search.totalMatches}** मिलते-जुलते iRA Synergy प्रोडक्ट्स मिले:`,
        `मला **${search.totalMatches}** संबंधित iRA Synergy उत्पादने आढळली:`,
        `Mujhe **${search.totalMatches}** matching iRA Synergy product(s) mile:`
      ),
      "",
      ...search.results.map(
        (r) => `- **${r.name}** (${r.category}) — ${r.shortDescription.slice(0, 110)}`
      ),
      "",
      L(
        lang,
        "Ask about any one of these for full specifications, PDF brochure, or a custom quote!",
        "इनमें से किसी के भी स्पेसिफिकेशन, PDF ब्रोशर या कोटेशन के लिए पूछें!",
        "यापैकी कोणत्याही उत्पादनाचे स्पेसिफिकेशन्स, PDF ब्रोशर किंवा कोटेशन विचारा!",
        "Inmein se kisi ke bhi full specs, brochure ya quote ke liye poochhein!"
      ),
    ];
    return {
      language: lang,
      text: lines.join("\n"),
      cards: { products: search.results },
    };
  }

  // 9. Strict off-topic guardrail
  const tokens = extractSearchTokens(query);
  void tokens;
  return {
    language: lang,
    text: L(
      lang,
      "I am **iRA Assistant**, dedicated exclusively to **iRA Synergy Private Limited** — our 44+ infrastructure & sustainability products, technical specifications, brochures, comparisons, certifications, projects, and enquiries.\n\nI can't help with unrelated topics, but try asking:\n- *\"Specs of Automatic Organic Food Waste Compost Machine\"*\n- *\"Compare Electrical vs Smokeless Bio Medical Incinerator\"*\n- *\"Best machine for a hospital with 50 kg/day waste\"*\n- *\"Office address and contact details\"*",
      "मैं **iRA Assistant** हूँ और केवल **iRA Synergy Private Limited** के प्रोडक्ट्स, स्पेसिफिकेशन, ब्रोशर, तुलना, प्रमाणपत्र, प्रोजेक्ट्स और कोटेशन के बारे में ही मदद कर सकता हूँ।\n\nकृपया इनसे जुड़ा कोई प्रश्न पूछें, जैसे:\n- *\"ऑर्गेनिक फूड वेस्ट कम्पोस्ट मशीन के स्पेसिफिकेशन\"*\n- *\"अस्पताल के लिए बेस्ट वेस्ट मशीन कौन सी है?\"*\n- *\"कंपनी का पता और फोन नंबर\"*",
      "मी **iRA Assistant** आहे आणि फक्त **iRA Synergy Private Limited** ची उत्पादने, स्पेसिफिकेशन्स, ब्रोशर, तुलना, प्रमाणपत्रे, प्रकल्प आणि कोटेशन याबद्दलच मदत करू शकतो.\n\nकृपया याबद्दल विचारा, उदा.:\n- *\"ऑर्गेनिक वेस्ट कम्पोस्ट मशीनचे स्पेसिफिकेशन्स\"*\n- *\"तुमचा पत्ता आणि फोन नंबर काय आहे?\"*\n- *\"शाळेसाठी कोणते प्रॉडक्ट्स आहेत?\"*",
      "Main **iRA Assistant** hoon — main sirf **iRA Synergy Private Limited** ke 44+ products, technical specs, brochures, comparisons, certifications, projects aur enquiries mein help kar sakta hoon.\n\nAap yeh poochh sakte hain:\n- *\"E cart for garbage ka range aur price batao\"*\n- *\"Hospital ke liye 50 kg/day waste machine suggest karo\"*\n- *\"Company ka address aur WhatsApp number\"*"
    ),
    cards: undefined,
  };
}

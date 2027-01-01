import { products as rawProducts, productCategories } from "@/data/products";
import {
  companyInfo,
  certifications,
  teamMembers,
  companyStats,
  platforms,
} from "@/data/company";
import { solutions } from "@/data/solutions";
import { projects } from "@/data/projects";
import type { Product, ProductCategory } from "@/types";

export const allProducts: Product[] = rawProducts as Product[];

export const PRICING_POLICY =
  "Price on Request as per order specifications (MOQ: 1 Unit).";
export const GSTIN = "27AAICI9182Q1ZK";
export const PAN = "AAICI9182Q";

export type SupportedLanguage = "en" | "hi" | "mr" | "hinglish";

export interface ProductSummaryCard {
  slug: string;
  name: string;
  category: string;
  badge?: string;
  shortDescription: string;
  image: string;
  topSpecs: { label: string; value: string }[];
  url: string;
  brochureUrl?: string;
  price: string;
}

export interface ProductDetailPayload extends ProductSummaryCard {
  description: string;
  features: string[];
  specs: { label: string; value: string }[];
  certifications: string[];
  inStock: boolean;
}

export interface ComparisonPayload {
  products: {
    slug: string;
    name: string;
    category: string;
    image: string;
    url: string;
    brochureUrl?: string;
    price: string;
    certifications: string[];
    specs: Record<string, string>;
  }[];
  specLabels: string[];
}

export interface CompanyInfoPayload {
  name: string;
  tagline: string;
  mission: string;
  founded: string;
  employees: string;
  gstin: string;
  pan: string;
  phone: string;
  additionalPhones: string[];
  whatsapp: string;
  whatsappUrl: string;
  email: string;
  website: string;
  address: string;
  directors: { name: string; title: string; quote: string }[];
  team: { name: string; role: string; email?: string }[];
  stats: { label: string; value: string }[];
  certifications: string[];
  platforms: string[];
  flagshipProjects: {
    title: string;
    client: string;
    location: string;
    category: string;
    summary: string;
  }[];
}

export interface AssistantCardPayload {
  products?: ProductSummaryCard[];
  comparison?: ComparisonPayload;
  openEnquiry?: boolean;
  enquiryProduct?: string;
  whatsappText?: string;
}

// Multilingual synonym map (Hindi, Marathi, Hinglish -> canonical English search terms)
const SYNONYM_MAP: Record<string, string[]> = {
  kachra: ["waste", "garbage", "solid", "municipal"],
  kachara: ["waste", "garbage", "solid", "municipal"],
  kuda: ["waste", "garbage", "bin", "dust"],
  khad: ["compost", "composter", "organic", "food"],
  khat: ["compost", "composter", "organic"],
  composter: ["compost", "organic", "rotary", "drum"],
  composting: ["compost", "organic", "rotary", "drum"],
  bhatti: ["incinerator", "combustion", "waste"],
  incinerators: ["incinerator"],
  jala: ["incinerator", "bio", "solid"],
  shauchalay: ["toilet", "electronic", "sanitation"],
  sandas: ["toilet", "electronic"],
  toilet: ["toilet", "electronic", "sanitation"],
  pad: ["sanitary", "napkin", "vending"],
  napkin: ["sanitary", "napkin", "vending"],
  bijli: ["solar", "electric", "power", "energy"],
  saur: ["solar", "renewable", "energy"],
  urja: ["energy", "solar", "biogas", "gasifier"],
  gadi: ["cart", "van", "electric", "trolley"],
  gaadi: ["cart", "van", "electric", "trolley"],
  vehicle: ["cart", "van", "electric"],
  ecart: ["e-cart", "cart", "garbage", "electric"],
  rickshaw: ["e-cart", "cart", "garbage", "electric"],
  dustbin: ["waste", "bin", "smart"],
  bin: ["waste", "bin", "smart"],
  bins: ["waste", "bin", "smart"],
  school: ["lab", "atal", "tinkering", "science", "robotics", "library", "earthquake"],
  shala: ["lab", "atal", "tinkering", "science", "robotics", "library"],
  college: ["lab", "library", "science", "robotics", "reading"],
  library: ["library", "digital", "reading", "portable"],
  hospital: ["bio", "medical", "incinerator"],
  clinic: ["bio", "medical", "incinerator"],
  aspatal: ["bio", "medical", "incinerator"],
  davakhana: ["bio", "medical", "incinerator"],
  hotel: ["compost", "food", "organic", "biogas"],
  canteen: ["compost", "food", "organic", "biogas"],
  restaurant: ["compost", "food", "organic", "biogas"],
  society: ["compost", "organic", "waste"],
  park: ["fitness", "gym", "outdoor", "adult", "kids"],
  garden: ["fitness", "gym", "outdoor", "adult", "kids"],
  gym: ["fitness", "outdoor", "adult", "kids"],
  vyayam: ["fitness", "gym", "outdoor"],
  kids: ["kids", "learning", "fitness", "station"],
  children: ["kids", "learning", "fitness", "station"],
  bachcho: ["kids", "learning", "fitness"],
  bottle: ["pet", "bottle", "crusher", "plastic"],
  pet: ["pet", "bottle", "crusher"],
  plastic: ["plastic", "shredder", "baling", "crusher", "grinder", "fatka", "interlock", "pavement"],
  plastik: ["plastic", "shredder", "baling", "crusher", "grinder", "fatka"],
  fatka: ["fatka", "dust", "remover"],
  bale: ["baling", "hydraulic", "plastic"],
  baler: ["baling", "hydraulic", "plastic"],
  shred: ["shredder", "shredding"],
  crush: ["crusher", "pet", "bottle"],
  grind: ["grinder", "plastic"],
  pavement: ["interlock", "pavement", "block", "plastic"],
  block: ["interlock", "pavement", "block", "plastic"],
  tiles: ["interlock", "pavement", "block", "plastic"],
  biogas: ["bio-gas", "biogas", "containerized", "gas"],
  gas: ["bio-gas", "biogas", "gasifier"],
  gobar: ["bio-gas", "biogas", "compost"],
  air: ["air", "purifier"],
  hawa: ["air", "purifier"],
  dhua: ["smoke", "scrubber", "smokeless"],
  smoke: ["smoke", "scrubber", "smokeless"],
  water: ["water", "atm", "pure"],
  pani: ["water", "atm", "pure"],
  paani: ["water", "atm", "pure"],
  bus: ["bus", "stop", "shelter", "solar"],
  shelter: ["shelter", "cyclone", "bus", "stop"],
  cyclone: ["cyclone", "safe", "zone", "shelter"],
  food: ["food", "trolley", "stall"],
  stall: ["container", "food", "stall", "trolley"],
  snack: ["snacks", "beverage", "vending"],
  snacks: ["snacks", "beverage", "vending"],
  bag: ["cloth", "bag", "vending"],
  bags: ["cloth", "bag", "vending"],
  thaila: ["cloth", "bag", "vending"],
  animal: ["dead", "animal", "incinerator"],
  dead: ["dead", "animal", "incinerator"],
  poultry: ["dead", "animal", "incinerator"],
  coconut: ["coconut", "waste", "shredder"],
  nariyal: ["coconut", "waste", "shredder"],
  bench: ["solar", "smart", "bench"],
  pole: ["smart", "pole"],
  tree: ["solar", "tree"],
  rotary: ["rotary", "drum", "composter"],
  drum: ["rotary", "drum", "composter"],
  trommel: ["trommel", "screening", "conveyor"],
  conveyor: ["trommel", "screening", "conveyor"],
  screening: ["trommel", "screening", "conveyor"],
  atl: ["atal", "tinkering", "lab"],
  robotics: ["robotics", "ai", "lab"],
  earthquake: ["earthquake", "safety", "lab"],
  fuel: ["fuel-free", "fuel", "incinerator"],
  fuelfree: ["fuel-free", "incinerator"],
  smokeless: ["smokeless", "bio", "medical", "incinerator"],
  electrical: ["electrical", "bio", "medical", "incinerator"],
  biomedical: ["bio", "medical", "incinerator"],
  // Devanagari quick keywords
  "कचरा": ["waste", "garbage", "solid", "municipal"],
  "खाद": ["compost", "composter", "organic"],
  "कंपोस्ट": ["compost", "composter", "organic"],
  "कम्पोस्ट": ["compost", "composter", "organic"],
  "भट्टी": ["incinerator"],
  "इंसिनरेटर": ["incinerator"],
  "प्लास्टिक": ["plastic", "shredder", "crusher", "grinder", "baling"],
  "सोलर": ["solar", "tree", "bench", "renewable"],
  "शौचालय": ["toilet", "electronic"],
  "पानी": ["water", "atm"],
  "जिम": ["fitness", "outdoor", "adult", "kids"],
  "स्कूल": ["lab", "atal", "science", "robotics", "library"],
  "अस्पताल": ["bio", "medical", "incinerator", "sanitary"],
  "वेस्ट": ["waste", "solid", "organic", "garbage"],
  "मैनेजमेंट": ["waste", "management"],
  "बेंच": ["bench", "solar"],
  "बायोगैस": ["bio-gas", "containerized"],
  "बायो": ["bio", "medical", "gas"],
  "बॉटल": ["bottle", "pet", "crusher"],
  "बोटल": ["bottle", "pet", "crusher"],
  "कार्ट": ["cart", "garbage", "electric"],
  "ई-कार्ट": ["cart", "garbage", "electric"],
};

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "to", "of", "in", "on", "for",
  "with", "about", "and", "or", "at", "by", "from", "as", "it", "this", "that",
  "your", "you", "our", "we", "me", "my", "do", "does", "have", "has", "can", "could",
  "what", "which", "who", "when", "where", "why", "how", "tell", "show", "give", "list",
  "please", "pls", "need", "want", "looking", "find", "get", "know", "info", "information",
  "detail", "details", "spec", "specs", "specification", "specifications", "feature",
  "features", "price", "cost", "rate", "quote", "quotation", "brochure", "pdf", "download",
  "product", "products", "machine", "machines", "unit", "system", "plant", "compare",
  "vs", "versus", "difference", "between", "better", "best", "good", "recommend", "suggest",
  // Hinglish stop words
  "kya", "hai", "hain", "ka", "ki", "ke", "ko", "se", "aur", "ya", "bhi", "me", "mein",
  "par", "pe", "chahiye", "batao", "bataiye", "bataye", "dikhao", "do", "mujhe", "humko",
  "hame", "hamare", "aapka", "aapke", "aapki", "kitna", "kitni", "kimat", "daam", "bhav",
  "wala", "wali", "wale", "liye", "kaunsa", "konsa", "kahan", "kaise", "hai?", "na", "ji",
  "sa", "si", "bare", "baare", "jankari", "mahiti", "ahe", "aahe", "mala", "amhala", "tumche",
  "tumchya", "konte", "konta", "kay", "pahije", "dya", "sanga", "ani", "madhe", "baddal",
  // Devanagari stop words
  "क्या", "है", "हैं", "का", "की", "के", "को", "में", "से", "और", "या", "पर", "के लिए",
  "चाहिए", "बताओ", "बताइए", "दिखाओ", "मुझे", "हमें", "आपका", "आपके", "आपकी", "पास",
  "कौन", "से", "सा", "सी", "कितना", "कितनी", "कीमत", "दाम", "भाव", "जानकारी", "प्रोडक्ट",
  "उत्पादन", "आहे", "आहेत", "मला", "तुमचे", "तुमचा", "काय", "पाहिजे", "सांगा", "माहिती",
  "आणि", "बद्दल", "द्या", "दाखवा",
]);

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[-_/()&,.:;!?]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractSearchTokens(query: string): string[] {
  const cleaned = normalizeText(query);
  if (!cleaned) return [];
  const rawTokens = cleaned.split(" ").filter(Boolean);
  const expanded = new Set<string>();

  for (const tok of rawTokens) {
    if (tok.length < 2 && !/^[0-9]$/.test(tok)) continue;
    if (STOP_WORDS.has(tok)) continue;
    expanded.add(tok);
    const syns = SYNONYM_MAP[tok];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }

  // Handle combined tokens like "e cart" -> "ecart"
  if (cleaned.includes("e cart") || cleaned.includes("ecart")) {
    expanded.add("cart");
    expanded.add("garbage");
    expanded.add("electric");
  }
  if (cleaned.includes("bio gas") || cleaned.includes("biogas")) {
    expanded.add("biogas");
    expanded.add("bio");
    expanded.add("gas");
  }
  if (cleaned.includes("pet bottle")) {
    expanded.add("pet");
    expanded.add("bottle");
    expanded.add("crusher");
  }
  if (cleaned.includes("waste management")) {
    expanded.add("waste");
    expanded.add("management");
  }

  // Expand official category brand-line phrases
  if (cleaned.includes("ira's learn") || cleaned.includes("iras learn") || cleaned.includes("ira learn")) {
    expanded.add("education");
    expanded.add("learn");
    expanded.add("lab");
    expanded.add("library");
  }
  if (cleaned.includes("ira's eco") || cleaned.includes("iras eco") || cleaned.includes("ira eco")) {
    expanded.add("waste");
    expanded.add("management");
    expanded.add("eco");
  }
  if (cleaned.includes("ira's renew") || cleaned.includes("iras renew") || cleaned.includes("ira renew")) {
    expanded.add("renewable");
    expanded.add("solar");
    expanded.add("renew");
  }
  if (cleaned.includes("ira's care") || cleaned.includes("iras care") || cleaned.includes("ira care")) {
    expanded.add("public");
    expanded.add("health");
    expanded.add("care");
  }
  if (cleaned.includes("ira's playfit") || cleaned.includes("iras playfit") || cleaned.includes("playfit")) {
    expanded.add("fitness");
    expanded.add("playfit");
  }
  if (cleaned.includes("ira's urban") || cleaned.includes("iras urban") || cleaned.includes("ira urban")) {
    expanded.add("smart");
    expanded.add("city");
    expanded.add("urban");
  }

  return Array.from(expanded);
}

export function toProductSummaryCard(p: Product): ProductSummaryCard {
  const topSpecs = (p.specs || []).slice(0, 3).map((s) => ({
    label: s.label,
    value: s.value,
  }));
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    badge: p.badge,
    shortDescription: p.shortDescription || p.description.slice(0, 180),
    image: p.images?.[0] || "/images/logo.jpg",
    topSpecs,
    url: `/products/${p.slug}`,
    brochureUrl: p.brochureUrl,
    price: PRICING_POLICY,
  };
}

export function toProductDetailPayload(p: Product): ProductDetailPayload {
  return {
    ...toProductSummaryCard(p),
    description: p.description,
    features: p.features || [],
    specs: p.specs || [],
    certifications: p.certifications || [],
    inStock: p.inStock,
  };
}

interface IndexedProductFields {
  name: string;
  slug: string;
  category: string;
  badge: string;
  shortDesc: string;
  desc: string;
  features: string;
  specs: string;
  certs: string;
}

const PRODUCT_SEARCH_INDEX = new Map<string, IndexedProductFields>(
  allProducts.map((product) => [
    product.slug,
    {
      name: normalizeText(product.name),
      slug: normalizeText(product.slug),
      category: normalizeText(product.category),
      badge: normalizeText(product.badge || ""),
      shortDesc: normalizeText(product.shortDescription || ""),
      desc: normalizeText(product.description || ""),
      features: normalizeText((product.features || []).join(" ")),
      specs: normalizeText(
        (product.specs || []).map((s) => `${s.label} ${s.value}`).join(" ")
      ),
      certs: normalizeText((product.certifications || []).join(" ")),
    },
  ])
);

export function scoreProduct(product: Product, query: string, tokens: string[]): number {
  const normQuery = normalizeText(query);
  const idx = PRODUCT_SEARCH_INDEX.get(product.slug);
  const name = idx ? idx.name : normalizeText(product.name);
  const slug = idx ? idx.slug : normalizeText(product.slug);
  const category = idx ? idx.category : normalizeText(product.category);
  const badge = idx ? idx.badge : normalizeText(product.badge || "");
  const shortDesc = idx ? idx.shortDesc : normalizeText(product.shortDescription || "");
  const desc = idx ? idx.desc : normalizeText(product.description || "");
  const features = idx ? idx.features : normalizeText((product.features || []).join(" "));
  const specs = idx
    ? idx.specs
    : normalizeText((product.specs || []).map((s) => `${s.label} ${s.value}`).join(" "));
  const certs = idx ? idx.certs : normalizeText((product.certifications || []).join(" "));

  let score = 0;

  if (normQuery.length >= 3) {
    if (name === normQuery || slug === normQuery) score += 150;
    else if (name.includes(normQuery)) score += 80;
    else if (normQuery.includes(name) && name.length >= 5) score += 70;
    if (badge && (badge === normQuery || normQuery.includes(badge))) score += 60;
    if (category.includes(normQuery)) score += 30;
  }

  for (const tok of tokens) {
    if (tok.length < 2) continue;
    let tokScore = 0;
    const wordRe = new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
    if (wordRe.test(name)) tokScore += 18;
    else if (name.includes(tok)) tokScore += 12;

    if (badge && (wordRe.test(badge) || badge.includes(tok))) tokScore += 14;
    if (wordRe.test(slug)) tokScore += 8;
    if (category.includes(tok)) tokScore += 8;
    if (wordRe.test(shortDesc)) tokScore += 5;
    if (features.includes(tok)) tokScore += 4;
    if (specs.includes(tok)) tokScore += 3;
    if (desc.includes(tok)) tokScore += 2;
    if (certs.includes(tok)) tokScore += 2;
    score += tokScore;
  }

  return score;
}

export function detectExplicitCategory(query: string): ProductCategory | undefined {
  const norm = normalizeText(query);
  if (!norm) return undefined;

  if (
    /\b(education|ira s learn|iras learn|ira learn|smart school)\b/.test(norm) ||
    /(शिक्षा|शिक्षण|शाळा)/.test(query)
  ) {
    return "Education";
  }
  if (
    /\b(waste management|ira s eco|iras eco|ira eco)\b/.test(norm) ||
    /(वेस्ट मैनेजमेंट|वेस्ट मॅनेजमेंट)/.test(query)
  ) {
    return "Waste Management";
  }
  if (
    /\b(renewable energy|ira s renew|iras renew|ira renew)\b/.test(norm) ||
    /(सौर ऊर्जा|अक्षय ऊर्जा|नवीकरणीय ऊर्जा)/.test(query)
  ) {
    return "Renewable Energy";
  }
  if (
    /\b(public health|hygiene|ira s care|iras care|ira care)\b/.test(norm) ||
    /(सार्वजनिक स्वास्थ्य|आरोग्य|स्वच्छता)/.test(query)
  ) {
    return "Public Health";
  }
  if (
    /\b(fitness|open gym|ira s playfit|iras playfit|playfit)\b/.test(norm) ||
    /(फिटनेस|जिम|व्यायाम)/.test(query)
  ) {
    return "Fitness";
  }
  if (
    /\b(smart city|ira s urban|iras urban|ira urban)\b/.test(norm) ||
    /(स्मार्ट सिटी)/.test(query)
  ) {
    return "Smart City";
  }
  return undefined;
}

export function searchProductsData(
  query: string,
  category?: string,
  limit = 6
): { category?: string; totalMatches: number; results: ProductSummaryCard[] } {
  const explicitCat = category?.trim() || detectExplicitCategory(query);
  const normCategory = explicitCat ? normalizeText(explicitCat) : "";
  const pool = normCategory
    ? allProducts.filter((p) => {
        const pc = normalizeText(p.category);
        return pc === normCategory || pc.includes(normCategory);
      })
    : allProducts;

  const tokens = extractSearchTokens(query);

  if (tokens.length === 0 && normCategory) {
    const lockedCategory = pool[0]?.category || explicitCat;
    const sliced = pool.slice(0, limit).map(toProductSummaryCard);
    return { category: lockedCategory, totalMatches: pool.length, results: sliced };
  }

  if (tokens.length === 0) {
    return { totalMatches: 0, results: [] };
  }

  const scored = pool
    .map((product) => ({ product, score: scoreProduct(product, query, tokens) }))
    .filter((item) => item.score >= 10)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { category: explicitCat, totalMatches: 0, results: [] };
  }

  // Strict category lock: never mix products from other categories in results
  const lockedCategory = scored[0].product.category;
  const sameCategory = scored.filter(
    (item) => item.product.category === lockedCategory
  );

  const topScore = sameCategory[0].score;
  const filtered =
    topScore >= 80
      ? sameCategory.filter(
          (item) => item.score >= Math.max(14, Math.floor(topScore * 0.25))
        )
      : sameCategory;

  return {
    category: lockedCategory,
    totalMatches: filtered.length,
    results: filtered.slice(0, limit).map((item) => toProductSummaryCard(item.product)),
  };
}

export function findProductExactOrFuzzy(slugOrName: string): Product | undefined {
  const raw = slugOrName.trim();
  if (!raw) return undefined;

  const norm = normalizeText(raw);
  // Exact slug or name
  const exact = allProducts.find(
    (p) =>
      p.slug.toLowerCase() === raw.toLowerCase() ||
      normalizeText(p.slug) === norm ||
      normalizeText(p.name) === norm
  );
  if (exact) return exact;

  // Contains full name inside query (prefer longest matching product name)
  const contained = allProducts
    .filter((p) => {
      const pn = normalizeText(p.name);
      return pn.length >= 6 && norm.includes(pn);
    })
    .sort((a, b) => b.name.length - a.name.length);
  if (contained[0]) return contained[0];

  // Fallback fuzzy scoring
  const tokens = extractSearchTokens(raw);
  if (tokens.length === 0) return undefined;

  const scored = allProducts
    .map((p) => ({ p, score: scoreProduct(p, raw, tokens) }))
    .filter((x) => x.score >= 12)
    .sort((a, b) => b.score - a.score);

  return scored[0]?.p;
}

export function getProductDetailsData(slugOrName: string): ProductDetailPayload | null {
  const found = findProductExactOrFuzzy(slugOrName);
  return found ? toProductDetailPayload(found) : null;
}

export function compareProductsData(namesOrSlugs: string[]): ComparisonPayload | null {
  const seen = new Set<string>();
  const resolved: Product[] = [];

  for (const query of namesOrSlugs) {
    const found = findProductExactOrFuzzy(query);
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      resolved.push(found);
    }
    if (resolved.length >= 4) break;
  }

  if (resolved.length < 2) return null;

  // Collect normalized spec labels across products
  const labelOrder: string[] = [];
  const labelKeyMap = new Map<string, string>();
  for (const p of resolved) {
    for (const s of (p.specs || []).slice(0, 10)) {
      const key = normalizeText(s.label);
      if (!labelKeyMap.has(key)) {
        labelKeyMap.set(key, s.label);
        labelOrder.push(s.label);
      }
    }
  }

  // Cap at 12 rows for readability
  const specLabels = labelOrder.slice(0, 12);

  return {
    specLabels,
    products: resolved.map((p) => {
      const specMap: Record<string, string> = {};
      for (const s of p.specs || []) {
        const key = normalizeText(s.label);
        const canonical = labelKeyMap.get(key);
        if (canonical && !specMap[canonical]) {
          specMap[canonical] = s.value;
        }
      }
      return {
        slug: p.slug,
        name: p.name,
        category: p.category,
        image: p.images?.[0] || "/images/logo.jpg",
        url: `/products/${p.slug}`,
        brochureUrl: p.brochureUrl,
        price: PRICING_POLICY,
        certifications: (p.certifications || []).slice(0, 6),
        specs: specMap,
      };
    }),
  };
}

interface RecommendationRule {
  category: ProductCategory;
  keywords: string[];
  slugs: string[];
  rationale: string;
}

const RECOMMENDATION_RULES: RecommendationRule[] = [
  {
    category: "Waste Management",
    keywords: ["hospital", "clinic", "medical", "biomedical", "bio-medical", "healthcare", "aspatal", "davakhana", "अस्पताल", "हॉस्पिटल"],
    slugs: [
      "bio-medical-waste-incinerator",
      "solid-waste-incinerator",
    ],
    rationale: "CPCB & MOEF compliant biomedical incinerators (IRA'S Eco) designed for hospitals, clinics, and laboratories.",
  },
  {
    category: "Education",
    keywords: ["school", "college", "education", "student", "stem", "nep", "atl", "shala", "university", "library", "robotics", "science lab", "स्कूल", "कॉलेज", "शिक्षा", "शाळा"],
    slugs: [
      "atal-tinkering-lab",
      "ai-robotics-lab",
      "science-kit-lab",
      "earthquake-safety-lab",
      "portable-digital-library",
      "smart-reading-room-digital-library",
    ],
    rationale: "NEP 2020 and CBSE-aligned interactive STEM labs, safety labs, and digital library setups (IRA'S Learn).",
  },
  {
    category: "Waste Management",
    keywords: ["hotel", "restaurant", "canteen", "kitchen", "food waste", "wet waste", "society", "residential", "temple", "airport", "mess", "compost", "biogas", "bio-gas", "organic", "खाद", "किचन", "होटल"],
    slugs: [
      "automatic-organic-food-waste-compost-machine",
      "rotary-drum-composter-machine",
      "containerized-bio-gas-plant",
    ],
    rationale: "Automated composting and biogas systems (IRA'S Eco) that convert organic/kitchen waste into compost or clean energy with up to 80–90% volume reduction.",
  },
  {
    category: "Waste Management",
    keywords: ["plastic", "recycling", "recycle", "pet", "bottle", "scrap", "bale", "baler", "pavement", "interlock", "fatka", "grinder", "प्लास्टिक", "रीसाइक्लिंग"],
    slugs: [
      "plastic-shredder-machine",
      "pet-bottle-crusher",
      "plastic-baling-machine",
      "fatka-machine",
      "plastic-waste-grinder-machine",
      "plastic-waste-interlock-pavement-block-plant",
    ],
    rationale: "End-to-end plastic waste processing line (IRA'S Eco) from dust removal and shredding/crushing to baling and interlock pavement block manufacturing.",
  },
  {
    category: "Waste Management",
    keywords: ["municipality", "municipal", "corporation", "gram panchayat", "panchayat", "ward", "swachh", "solid waste", "garbage", "dustbin", "bin", "trommel", "screening", "gasifier", "scrubber", "smoke", "fuel-free", "कचरा", "नगरपालिका", "महानगरपालिका"],
    slugs: [
      "e-cart-for-garbage",
      "smart-waste-bin",
      "trommel-screening-machine-with-feeding-conveyor",
      "municipal-solid-waste-shredder-machine",
      "gasifier-municipal-solid-waste-to-energy-generation-plant",
      "fuel-free-solid-waste-incinerator",
      "solid-waste-incinerator-with-smoke-control-system",
      "smoke-control-unit",
    ],
    rationale: "Integrated Swachh Bharat waste management systems (IRA'S Eco) covering collection, sorting, shredding, incineration, and smoke control.",
  },
  {
    category: "Waste Management",
    keywords: ["animal", "poultry", "slaughterhouse", "carcass", "hatchery", "livestock", "dead animal"],
    slugs: ["2-in-1-solid-waste-dead-animal-waste-incinerator"],
    rationale: "Dual-chamber high-temperature thermal disposal system (IRA'S Eco, up to 1200°C) engineered for poultry, livestock, and carcass waste.",
  },
  {
    category: "Waste Management",
    keywords: ["coconut", "nariyal", "husk"],
    slugs: ["coconut-waste-shredder-machine"],
    rationale: "Heavy-duty coconut waste shredder (IRA'S Eco) engineered for efficient organic biomass shredding.",
  },
  {
    category: "Public Health",
    keywords: ["air purifier", "indoor air", "outdoor air", "aqi", "pm2.5", "purifier"],
    slugs: [
      "fresh-air-purifier-indoor-unit",
      "solar-powered-outdoor-air-purifier",
    ],
    rationale: "HEPA & activated carbon air purification systems (IRA'S Care) for healthier indoor and outdoor public spaces.",
  },
  {
    category: "Public Health",
    keywords: ["water", "atm", "drinking", "ro", "pani", "paani", "पानी"],
    slugs: ["pure-water-atm"],
    rationale: "4-stage RO + UV + Ozonation automated drinking water ATM (IRA'S Care) for safe public hydration.",
  },
  {
    category: "Public Health",
    keywords: ["toilet", "sanitation", "washroom", "shauchalay", "sandas", "sanitary", "napkin", "pad", "menstrual", "hygiene", "शौचालय"],
    slugs: [
      "smart-electronic-toilet-unit",
      "sanitary-napkin-vending-machine",
    ],
    rationale: "Automated hygiene and sanitation units (IRA'S Care) built for schools, workplaces, hospitals, and public areas.",
  },
  {
    category: "Public Health",
    keywords: ["vending", "cloth bag", "bag", "snacks", "beverage", "food trolley", "food stall", "vendor", "street food", "livelihood"],
    slugs: [
      "smart-vend-cloth-bag-vending-machine",
      "snacks-beverage-vending-machine",
      "food-trolley",
      "container-food-stall",
    ],
    rationale: "Automated vending solutions and hygienic stainless-steel food vending units (IRA'S Care).",
  },
  {
    category: "Fitness",
    keywords: ["park", "garden", "gym", "fitness", "exercise", "workout", "playground", "kids", "children", "sports", "adult", "जिम", "पार्क", "बगीचा", "व्यायाम"],
    slugs: [
      "adult-outdoor-fitness-hub",
      "kids-outdoor-fitness-hub",
    ],
    rationale: "Weather-resistant EN 16630 compliant outdoor fitness hubs (IRA'S PlayFit) for adults and kids.",
  },
  {
    category: "Renewable Energy",
    keywords: ["solar", "renewable", "clean energy", "solar tree", "solar bench", "off-grid", "ev", "electric van", "market van", "सोलर", "ऊर्जा"],
    slugs: [
      "solar-tree",
      "solar-smart-bench",
      "electric-mobile-market-van",
    ],
    rationale: "Clean solar and electric renewable energy solutions (IRA'S Renew) engineered for low operating costs.",
  },
  {
    category: "Smart City",
    keywords: ["smart city", "csr", "coastal", "disaster", "cyclone", "flood", "shelter", "bus stop", "bus shelter", "smart pole", "pole", "cctv", "urban"],
    slugs: [
      "smart-pole",
      "smart-city-bus-shelter",
      "cyclone-safe-zone-shelter",
    ],
    rationale: "Turnkey Smart City and disaster-resilient urban infrastructure solutions (IRA'S Urban).",
  },
];

export function recommendProductsData(params: {
  useCase: string;
  wasteType?: string;
  capacity?: string;
  sector?: string;
  category?: string;
}): { category?: string; rationale: string; recommendations: ProductSummaryCard[] } {
  const combined = normalizeText(
    `${params.useCase} ${params.wasteType || ""} ${params.capacity || ""} ${params.sector || ""}`
  );

  const explicitCategory = params.category?.trim() || detectExplicitCategory(combined);
  const normExplicit = explicitCategory ? normalizeText(explicitCategory) : "";

  // Score every rule; restrict strictly to explicit category when provided
  const ruleMatches = RECOMMENDATION_RULES.filter(
    (rule) => !normExplicit || normalizeText(rule.category) === normExplicit
  )
    .map((rule) => {
      const kwHits = rule.keywords.filter((kw) => combined.includes(kw)).length;
      return { rule, kwHits };
    })
    .filter((entry) => entry.kwHits > 0)
    .sort((a, b) => b.kwHits - a.kwHits);

  // Lock onto ONE winning category
  const searchProbe = searchProductsData(combined, explicitCategory, 4);
  const targetCategory =
    explicitCategory ||
    ruleMatches[0]?.rule.category ||
    searchProbe.category;

  const matchedSlugs = new Set<string>();
  const rationales: string[] = [];

  for (const { rule } of ruleMatches) {
    if (targetCategory && rule.category !== targetCategory) continue;
    for (const s of rule.slugs) matchedSlugs.add(s);
    rationales.push(rule.rationale);
  }

  // Blend in direct keyword search results ONLY from the exact same category
  const sameCatSearch = targetCategory
    ? searchProductsData(combined, targetCategory, 4)
    : searchProbe;
  for (const r of sameCatSearch.results) {
    if (!targetCategory || r.category === targetCategory) {
      matchedSlugs.add(r.slug);
    }
  }

  let recommended: Product[] = [];
  for (const slug of matchedSlugs) {
    const p = allProducts.find((item) => item.slug === slug);
    if (p && (!targetCategory || p.category === targetCategory)) {
      recommended.push(p);
    }
  }

  // Prioritize items that actually match search tokens if many matched
  const tokens = extractSearchTokens(combined);
  if (recommended.length > 4 && tokens.length > 0) {
    recommended = recommended
      .map((p) => ({ p, s: scoreProduct(p, combined, tokens) }))
      .sort((a, b) => b.s - a.s)
      .map((x) => x.p);
  }

  const finalSlice = recommended.slice(0, 4).map(toProductSummaryCard);

  return {
    category: targetCategory,
    rationale:
      rationales.length > 0
        ? rationales[0]
        : targetCategory
        ? `Top matching ${targetCategory} products based on your requirement.`
        : "Top matching iRA Synergy products based on your requirement.",
    recommendations: finalSlice,
  };
}

export function listCategoriesData() {
  const categories = productCategories.map((cat) => {
    const matching = allProducts.filter((p) => p.category === cat);
    return {
      name: cat,
      count: matching.length,
      examples: matching.slice(0, 4).map((p) => ({ name: p.name, slug: p.slug })),
    };
  });

  return {
    totalProducts: allProducts.length,
    categories,
    solutions: solutions.map((s) => ({
      title: s.title,
      slug: s.slug,
      url: `/solutions/${s.slug}`,
      description: s.description,
    })),
  };
}

export function getCompanyInfoData(topic?: string): CompanyInfoPayload {
  const addr = companyInfo.address;
  const fullAddress = `${addr.street}, ${addr.city}, ${addr.state} ${addr.pincode}, ${addr.country}`;
  const filteredProjects = topic
    ? projects.filter((pr) =>
        normalizeText(`${pr.title} ${pr.category} ${pr.description} ${pr.location}`).includes(
          normalizeText(topic)
        )
      )
    : projects;

  const projectsList = (filteredProjects.length > 0 ? filteredProjects : projects).map(
    (pr) => ({
      title: pr.title,
      client: pr.client,
      location: pr.location,
      category: pr.category,
      summary: pr.description,
    })
  );

  return {
    name: companyInfo.name,
    tagline: companyInfo.tagline,
    mission: companyInfo.mission,
    founded: companyInfo.founded,
    employees: companyInfo.employees,
    gstin: GSTIN,
    pan: PAN,
    phone: companyInfo.phone,
    additionalPhones: companyInfo.additionalPhones.filter((n) => n !== "+91 88880 48480"),
    whatsapp: companyInfo.whatsapp,
    whatsappUrl: `https://wa.me/${companyInfo.whatsapp}`,
    email: companyInfo.email,
    website: `https://${companyInfo.website}`,
    address: fullAddress,
    directors: companyInfo.directors.map((d) => ({
      name: d.name,
      title: d.title,
      quote: d.quote,
    })),
    team: teamMembers.map((t) => ({
      name: t.name,
      role: t.role,
      email: t.email,
    })),
    stats: companyStats.map((s) => ({
      label: s.label,
      value: `${s.value}${s.suffix}`,
    })),
    certifications: certifications.map((c) => c.name),
    platforms: platforms.map((p) => p.name),
    flagshipProjects: projectsList.slice(0, 4),
  };
}

"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  X,
  Send,
  Square,
  Trash2,
  Sparkles,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { IraAssistantLogo } from "@/components/ui/IraAssistantLogo";
import { companyInfo } from "@/data/company";
import { useProducts } from "@/components/ProductsProvider";
import type {
  AssistantCardPayload,
  ProductSummaryCard,
  ComparisonPayload,
  SupportedLanguage,
} from "@/lib/ai/knowledge";
import {
  SafeFormattedText,
  AssistantProductCard,
  AssistantCompareTable,
  InlineEnquiryForm,
} from "@/components/chat/ChatMessageCards";

const LANG_OPTIONS: { code: SupportedLanguage; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हिं" },
  { code: "mr", label: "मर" },
  { code: "hinglish", label: "Hinglish" },
];

const WELCOME_COPY: Record<
  SupportedLanguage,
  { greeting: string; placeholder: string; chips: string[] }
> = {
  en: {
    greeting:
      "Hello! I'm **iRA Assistant**. Ask me about any of our 44+ products, technical specs, brochures, comparisons, or request a quote.",
    placeholder: "Ask products, specs or quotes...",
    chips: [
      "Show all products",
      "Waste management solutions",
      "Hospital waste machine",
      "Get a quote",
    ],
  },
  hi: {
    greeting:
      "नमस्ते! मैं **iRA Assistant** हूँ। हमारे 44+ प्रोडक्ट्स के स्पेसिफिकेशन, ब्रोशर, तुलना या कोटेशन के बारे में पूछें।",
    placeholder: "प्रोडक्ट, स्पेसिफिकेशन या कोटेशन पूछें...",
    chips: [
      "सभी प्रोडक्ट दिखाएं",
      "वेस्ट मैनेजमेंट प्रोडक्ट",
      "अस्पताल के लिए मशीन",
      "कोटेशन चाहिए",
    ],
  },
  mr: {
    greeting:
      "नमस्कार! मी **iRA Assistant** आहे. आमच्या 44+ उत्पादनांचे स्पेसिफिकेशन्स, ब्रोशर, तुलना किंवा कोटेशनबद्दल विचारा.",
    placeholder: "प्रॉडक्ट, स्पेसिफिकेशन्स किंवा कोटेशन विचारा...",
    chips: [
      "सर्व उत्पादने दाखवा",
      "वेस्ट मॅनेजमेंट उत्पादने",
      "शाळेसाठी लॅब",
      "तुमचा पत्ता आणि फोन नंबर",
    ],
  },
  hinglish: {
    greeting:
      "Namaste! Main **iRA Assistant** hoon. Kisi bhi product ke specs, brochure, comparison ya quote ke baare mein poochhein.",
    placeholder: "Apna sawaal Hinglish mein poochhein...",
    chips: [
      "All products dikhao",
      "E cart for garbage ka range aur price",
      "Hospital ke liye machine suggest karo",
      "Office address & WhatsApp",
    ],
  },
};

function extractProductCardsFromToolOutput(
  toolName: string,
  output: unknown
): {
  products?: ProductSummaryCard[];
  comparison?: ComparisonPayload;
} {
  if (!output || typeof output !== "object") return {};
  const obj = output as Record<string, unknown>;

  if (toolName === "searchProducts" && Array.isArray(obj.results)) {
    return { products: obj.results as ProductSummaryCard[] };
  }
  if (toolName === "recommendProducts" && Array.isArray(obj.recommendations)) {
    return { products: obj.recommendations as ProductSummaryCard[] };
  }
  if (toolName === "getProductDetails" && obj.found && obj.product) {
    return { products: [obj.product as ProductSummaryCard] };
  }
  if (toolName === "compareProducts" && obj.found && obj.comparison) {
    return { comparison: obj.comparison as ComparisonPayload };
  }
  return {};
}

export default function ChatWidget() {
  const pathname = usePathname();
  const { products } = useProducts();

  const [isOpen, setIsOpen] = useState(false);
  const [showIdlePop, setShowIdlePop] = useState(false);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [quoteModalProduct, setQuoteModalProduct] = useState<string | null>(null);
  const [showInlineQuote, setShowInlineQuote] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const autoOpenedRef = useRef(false);
  const hasInteractedRef = useRef(false);
  const isOpenRef = useRef(false);
  const showIdlePopRef = useRef(false);
  const idleDismissedRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    showIdlePopRef.current = showIdlePop;
  }, [showIdlePop]);

  // Restore user's preferred language across page navigations
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("ira-assistant-lang");
      if (saved === "en" || saved === "hi" || saved === "mr" || saved === "hinglish") {
        setLanguage(saved);
      }
    } catch {
      // ignore storage errors in restricted browsing modes
    }
  }, []);

  const changeLanguage = (code: SupportedLanguage) => {
    setLanguage(code);
    try {
      window.sessionStorage.setItem("ira-assistant-lang", code);
    } catch {
      // ignore storage errors
    }
  };

  // Detect product slug when visitor is on /products/[slug]
  const currentProductSlug = useMemo(() => {
    const match = pathname?.match(/^\/products\/([^/]+)/);
    return match?.[1];
  }, [pathname]);

  const currentProduct = useMemo(() => {
    if (!currentProductSlug) return undefined;
    return products.find((p) => p.slug === currentProductSlug);
  }, [currentProductSlug, products]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
      }),
    []
  );

  const { messages, setMessages, sendMessage, status, stop, error, clearError } = useChat({
    transport,
  });

  const isBusy = status === "submitted" || status === "streaming";

  // Device-aware auto-pop on initial load (without stealing focus):
  // - Desktop (>=1024px): open full chat drawer after 600ms
  // - Phones & Tablets (<1024px): show compact mini popup bubble after 800ms so the hero stays visible
  useEffect(() => {
    const isDesktop = window.innerWidth >= 1024;
    const timer = window.setTimeout(() => {
      if (window.scrollY < 100 && !hasInteractedRef.current && !isOpenRef.current) {
        if (isDesktop) {
          autoOpenedRef.current = true;
          setIsOpen(true);
        } else if (!idleDismissedRef.current) {
          setShowIdlePop(true);
        }
      }
    }, isDesktop ? 600 : 800);
    return () => window.clearTimeout(timer);
  }, []);

  // Lock background page scroll on phones when the full-screen chat sheet is open
  useEffect(() => {
    if (!isOpen || typeof window === "undefined" || window.innerWidth >= 640) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Close drawer with Escape key (tablets with keyboard / desktop)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        autoOpenedRef.current = false;
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Wrap chat smoothly down on scroll, and pop a gentle mini message when paused at a spot
  useEffect(() => {
    const clearIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    const onScroll = () => {
      if (showIdlePopRef.current) {
        setShowIdlePop(false);
      }
      clearIdleTimer();

      if (window.scrollY > 120 && isOpenRef.current && autoOpenedRef.current && !hasInteractedRef.current) {
        autoOpenedRef.current = false;
        setIsOpen(false);
      }

      if (window.scrollY > 120 && !idleDismissedRef.current) {
        idleTimerRef.current = window.setTimeout(() => {
          if (!isOpenRef.current && !idleDismissedRef.current) {
            setShowIdlePop(true);
          }
        }, 3000);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearIdleTimer();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (isOpen && hasInteractedRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, status, showInlineQuote, isOpen]);

  const openManually = (triggerEl?: HTMLButtonElement) => {
    triggerEl?.blur();
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    setShowIdlePop(false);
    hasInteractedRef.current = true;
    autoOpenedRef.current = false;
    setIsOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 180);
  };

  const dismissIdlePop = () => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    idleDismissedRef.current = true;
    setShowIdlePop(false);
  };

  const closeDrawer = () => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    setShowIdlePop(false);
    autoOpenedRef.current = false;
    setIsOpen(false);
  };

  const submitText = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || isBusy) return;
    hasInteractedRef.current = true;
    autoOpenedRef.current = false;
    setShowInlineQuote(false);
    sendMessage(
      { text: trimmed },
      {
        body: {
          currentProductSlug,
          preferredLanguage: language,
        },
      }
    );
    setInput("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitText(input);
  };

  const handleRequestQuote = (productName: string) => {
    setQuoteModalProduct(productName);
    setShowInlineQuote(true);
  };

  const handleClear = () => {
    clearError();
    setMessages([]);
    setShowInlineQuote(false);
    setQuoteModalProduct(null);
  };

  // Build WhatsApp handoff URL with short conversation summary
  const whatsappHref = useMemo(() => {
    const lastUserMsg = [...messages]
      .reverse()
      .find((m) => m.role === "user")
      ?.parts.filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join(" ")
      .slice(0, 140);

    const summary = lastUserMsg
      ? `Hi iRA Synergy, I was chatting with iRA Assistant about: "${lastUserMsg}"${
          currentProduct ? ` (Viewing: ${currentProduct.name})` : ""
        }. Please share details/quotation.`
      : currentProduct
      ? `Hi iRA Synergy, I am interested in ${currentProduct.name}. Please share specifications and quotation.`
      : "Hi iRA Synergy, I would like to enquire about your products.";

    return `https://wa.me/${companyInfo.whatsapp}?text=${encodeURIComponent(summary)}`;
  }, [messages, currentProduct]);

  const welcome = WELCOME_COPY[language];
  const contextualChips = currentProduct
    ? [
        language === "hi"
          ? "इसके स्पेसिफिकेशन बताएं"
          : language === "mr"
          ? "याचे स्पेसिफिकेशन्स सांगा"
          : language === "hinglish"
          ? "Iske specs batao"
          : "Specs of this product",
        language === "hi"
          ? "ब्रोशर PDF डाउनलोड"
          : language === "mr"
          ? "ब्रोशर PDF"
          : language === "hinglish"
          ? "Brochure PDF chahiye"
          : "Download brochure",
        language === "hi"
          ? "कीमत और कोटेशन"
          : language === "mr"
          ? "किंमत आणि कोटेशन"
          : language === "hinglish"
          ? "Iska price aur quote batao"
          : "Get a quote for this",
        language === "hi"
          ? `और ${currentProduct.category} प्रोडक्ट्स`
          : language === "mr"
          ? `इतर ${currentProduct.category} उत्पादने`
          : language === "hinglish"
          ? `Aur ${currentProduct.category} products`
          : `More ${currentProduct.category} products`,
      ]
    : welcome.chips;

  const idlePopMessage = currentProduct
    ? language === "hi"
      ? `${currentProduct.name} के स्पेसिफिकेशन, ब्रोशर या कोटेशन चाहिए?`
      : language === "mr"
      ? `${currentProduct.name} चे स्पेसिफिकेशन्स, ब्रोशर किंवा कोटेशन हवे का?`
      : language === "hinglish"
      ? `${currentProduct.name} ke specs, brochure ya quote chahiye?`
      : `Need specs, brochure, or a quote for ${currentProduct.name}?`
    : language === "hi"
    ? "हमारे प्रोडक्ट्स या कोटेशन के बारे में कोई सवाल है? iRA Assistant से पूछें!"
    : language === "mr"
    ? "आमच्या उत्पादनांबद्दल किंवा कोटेशनसाठी काही प्रश्न आहे का? iRA Assistant ला विचारा!"
    : language === "hinglish"
    ? "Products ya quote ke baare mein koi sawaal hai? iRA Assistant se poochhein!"
    : "Have a question about our products or need a quote? Ask iRA Assistant!";

  return (
    <>
      {/* Launcher button + idle pause mini popup — rendered inline as bottom item in FloatingActionMenu */}
      <div className="relative flex items-center">
        {/* Mini popup speech bubble shown on mobile/tablet load & when visitor pauses after scrolling */}
        <div
          aria-hidden={isOpen || !showIdlePop}
          className={`absolute right-full mr-2.5 sm:mr-3 bottom-0.5 w-56 sm:w-64 max-w-[calc(100vw-5.5rem)] bg-white text-gray-800 rounded-2xl rounded-br-sm shadow-xl border border-emerald-200 px-3 py-2.5 pr-8 sm:pr-7 origin-bottom-right transition-all duration-300 ease-out ${
            !isOpen && showIdlePop
              ? "opacity-100 scale-100 translate-x-0 pointer-events-auto"
              : "opacity-0 scale-90 translate-x-2 pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={dismissIdlePop}
            tabIndex={!isOpen && showIdlePop ? 0 : -1}
            aria-label="Dismiss assistant tip"
            className="absolute top-1 right-1 p-1.5 sm:p-0.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer touch-manipulation"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => openManually(e.currentTarget)}
            tabIndex={!isOpen && showIdlePop ? 0 : -1}
            className="text-left block w-full cursor-pointer touch-manipulation"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-ira-primary mb-0.5">
              <IraAssistantLogo size="sm" showSparkle={false} />
              iRA Assistant
            </span>
            <span className="block text-[12px] leading-snug text-gray-700">
              {idlePopMessage}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => openManually(e.currentTarget)}
          aria-label="Open iRA Assistant"
          aria-hidden={isOpen}
          tabIndex={isOpen ? -1 : 0}
          title="iRA Assistant — Ask specs & quotes"
          className={`relative group flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 ease-out hover:scale-110 w-12 h-12 md:w-14 md:h-14 bg-white hover:bg-emerald-50/90 rounded-full border-2 border-ira-primary/35 hover:border-ira-primary cursor-pointer touch-manipulation ${
            isOpen ? "opacity-0 scale-75 pointer-events-none" : "opacity-100 scale-100"
          }`}
        >
          <IraAssistantLogo size="launcher" className="ring-0 bg-transparent" />
          <span className="absolute top-0 right-0 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white" />
          </span>
          {!showIdlePop && (
            <span className="hidden sm:flex items-center gap-1.5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute right-full mr-3 px-3 py-1.5 rounded-lg bg-ira-primary-dark text-white text-[12px] font-medium whitespace-nowrap shadow-lg border border-white/10">
              iRA Assistant
              <span className="text-emerald-200 font-normal">— Ask specs & quotes</span>
            </span>
          )}
        </button>
      </div>

      {/* Chat Drawer — full-screen sheet on phones, floating right panel on tablets & desktop */}
      <div
        role="dialog"
        aria-label="iRA Assistant Chat"
        aria-hidden={!isOpen}
        className={`fixed z-[70] inset-0 w-full h-[100dvh] rounded-none sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[400px] md:w-[420px] sm:h-[min(620px,calc(100dvh-5rem))] lg:bottom-6 lg:right-6 lg:h-[min(650px,calc(100dvh-5.5rem))] sm:rounded-2xl bg-ira-surface shadow-2xl border-0 sm:border sm:border-emerald-900/15 flex flex-col overflow-hidden origin-bottom-right transition-all duration-300 ease-out ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 sm:scale-75 translate-y-8 sm:translate-y-6 pointer-events-none"
        }`}
      >
          {/* Header */}
          <div className="bg-gradient-to-r from-ira-primary-dark to-ira-primary text-white px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <IraAssistantLogo size="header" className="ring-white/30 shadow-xs" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-[14px] font-bold leading-tight truncate">
                    iRA Assistant
                  </h3>
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                </div>
                <p className="text-[11px] text-emerald-100/90 truncate">
                  Product specs • EN / हिं / मर / Hinglish
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                title="Continue on WhatsApp"
                aria-label="Continue on WhatsApp"
                className="p-2.5 sm:p-1.5 min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white transition-colors touch-manipulation"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="p-2.5 sm:p-1.5 min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-lg hover:bg-white/15 text-emerald-100 transition-colors cursor-pointer touch-manipulation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={closeDrawer}
                title="Close chat"
                aria-label="Close chat"
                className="p-2.5 sm:p-1.5 min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-lg hover:bg-white/15 text-white transition-colors cursor-pointer touch-manipulation"
              >
                <X className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>

          {/* Language Selector & Active Product Context Bar */}
          <div className="px-3 py-2 bg-white border-b border-gray-200/80 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-1 flex-wrap">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    hasInteractedRef.current = true;
                    autoOpenedRef.current = false;
                    changeLanguage(opt.code);
                  }}
                  className={`px-2.5 py-1.5 sm:px-2 sm:py-0.5 rounded-full text-[12px] sm:text-[11px] font-medium transition-colors cursor-pointer touch-manipulation ${
                    language === opt.code
                      ? "bg-ira-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-ira-primary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                hasInteractedRef.current = true;
                autoOpenedRef.current = false;
                setQuoteModalProduct(currentProduct?.name || "");
                setShowInlineQuote((prev) => !prev);
              }}
              className="px-2 py-1 sm:p-0 text-[12px] sm:text-[11px] font-semibold text-ira-primary hover:text-ira-accent whitespace-nowrap cursor-pointer touch-manipulation"
            >
              + Get Quote
            </button>
          </div>

          {currentProduct && (
            <div className="px-3 py-1.5 bg-emerald-50 border-b border-emerald-100 flex items-center gap-1.5 text-[11.5px] text-ira-primary-dark shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-ira-accent shrink-0" />
              <span className="truncate">
                Viewing: <strong>{currentProduct.name}</strong>
              </span>
            </div>
          )}

          {/* Messages Area */}
          <div
            aria-live="polite"
            className="flex-1 overflow-y-auto overscroll-contain px-3 py-3 space-y-3"
          >
            {/* Welcome Card */}
            <div className="bg-white rounded-2xl rounded-tl-sm border border-gray-200/80 p-3 shadow-xs space-y-2.5">
              <SafeFormattedText text={welcome.greeting} />
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 sm:gap-1.5 pt-1">
                  {contextualChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => submitText(chip)}
                      className="text-left px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-ira-primary-dark text-[12.5px] sm:text-[11.5px] font-medium transition-colors cursor-pointer touch-manipulation"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Conversation Messages */}
            {messages.map((message) => {
              const isUser = message.role === "user";
              const collectedProducts: ProductSummaryCard[] = [];
              const detailProducts: ProductSummaryCard[] = [];
              const seenSlugs = new Set<string>();
              let comparison: ComparisonPayload | undefined;
              let shouldOpenEnquiry = false;
              let enquiryProduct: string | undefined;

              if (!isUser) {
                for (const part of message.parts) {
                  const p = part as unknown as Record<string, unknown>;
                  if (p.type === "data-ira-cards" && p.data && typeof p.data === "object") {
                    const cardData = p.data as AssistantCardPayload;
                    if (Array.isArray(cardData.products)) {
                      for (const prod of cardData.products) {
                        if (!seenSlugs.has(prod.slug)) {
                          seenSlugs.add(prod.slug);
                          collectedProducts.push(prod);
                        }
                      }
                    }
                    if (cardData.comparison) {
                      comparison = cardData.comparison;
                    }
                    if (cardData.openEnquiry) {
                      shouldOpenEnquiry = true;
                      enquiryProduct = cardData.enquiryProduct;
                    }
                  } else if (
                    typeof p.type === "string" &&
                    p.type.startsWith("tool-") &&
                    p.state === "output-available"
                  ) {
                    const toolName = p.type.slice(5);
                    const extracted = extractProductCardsFromToolOutput(
                      toolName,
                      p.output
                    );
                    if (extracted.products) {
                      for (const prod of extracted.products) {
                        if (!seenSlugs.has(prod.slug)) {
                          seenSlugs.add(prod.slug);
                          collectedProducts.push(prod);
                        }
                        if (toolName === "getProductDetails") {
                          detailProducts.push(prod);
                        }
                      }
                    }
                    if (extracted.comparison) {
                      comparison = extracted.comparison;
                    }
                  }
                }
              }

              // Strict category lock on displayed cards: never mix categories in one reply
              const lockedCategory =
                detailProducts[0]?.category || collectedProducts[0]?.category;
              const scopedProducts =
                detailProducts.length > 0 &&
                detailProducts.length === collectedProducts.length
                  ? detailProducts
                  : lockedCategory
                  ? collectedProducts.filter((prod) => prod.category === lockedCategory)
                  : collectedProducts;

              const textParts = message.parts
                .filter(
                  (part): part is { type: "text"; text: string } =>
                    part.type === "text" && typeof part.text === "string"
                )
                .map((part) => part.text)
                .join("\n\n");

              if (isUser) {
                return (
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-ira-primary text-white px-3.5 py-2 text-[13.5px] leading-relaxed shadow-xs">
                      {textParts}
                    </div>
                  </div>
                );
              }

              return (
                <div key={message.id} className="space-y-2 max-w-[94%]">
                  {textParts && (
                    <div className="bg-white rounded-2xl rounded-tl-sm border border-gray-200/80 p-3 shadow-xs">
                      <SafeFormattedText text={textParts} />
                    </div>
                  )}

                  {comparison && (
                    <AssistantCompareTable
                      comparison={comparison}
                      onRequestQuote={handleRequestQuote}
                    />
                  )}

                  {!comparison && scopedProducts.length > 0 && (
                    <div className="space-y-2">
                      {scopedProducts.slice(0, 4).map((prod) => (
                        <AssistantProductCard
                          key={prod.slug}
                          product={prod}
                          onRequestQuote={handleRequestQuote}
                        />
                      ))}
                    </div>
                  )}

                  {shouldOpenEnquiry && (
                    <InlineEnquiryForm
                      defaultProduct={enquiryProduct || currentProduct?.name}
                      language={language}
                    />
                  )}
                </div>
              );
            })}

            {/* Manual Inline Quote Form */}
            {showInlineQuote && (
              <div className="max-w-[94%] space-y-1.5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowInlineQuote(false)}
                    className="text-[11px] text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    Hide form ✕
                  </button>
                </div>
                <InlineEnquiryForm
                  defaultProduct={quoteModalProduct || currentProduct?.name}
                  language={language}
                />
              </div>
            )}

            {/* Thinking Indicator */}
            {isBusy && (
              <div className="flex items-center gap-2 text-[12px] text-gray-500 pl-1">
                <IraAssistantLogo size="sm" showSparkle={false} className="animate-pulse" />
                <span>Thinking...</span>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                Sorry, something went wrong. Please try again or reach us on{" "}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  WhatsApp
                </a>
                .
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar — 16px text on mobile prevents iOS Safari auto-zoom */}
          <form
            onSubmit={handleFormSubmit}
            className="p-2.5 bg-white border-t border-gray-200 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              id="ira-assistant-input"
              name="message"
              type="text"
              value={input}
              onFocus={() => {
                hasInteractedRef.current = true;
                autoOpenedRef.current = false;
              }}
              onChange={(e) => {
                hasInteractedRef.current = true;
                autoOpenedRef.current = false;
                setInput(e.target.value);
              }}
              placeholder={welcome.placeholder}
              maxLength={2000}
              className="flex-1 px-3.5 py-2.5 sm:px-3 sm:py-2 rounded-xl bg-gray-100 text-[16px] sm:text-[13.5px] text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-ira-primary/30 focus:bg-white border border-transparent focus:border-ira-primary/40 transition-colors touch-manipulation"
            />
            {isBusy ? (
              <button
                type="button"
                onClick={() => stop()}
                aria-label="Stop generating"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl bg-gray-800 hover:bg-gray-900 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer touch-manipulation"
              >
                <Square className="w-4 h-4 sm:w-3.5 sm:h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl bg-ira-primary hover:bg-ira-accent disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer touch-manipulation"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Footer Attribution (with iOS home-indicator safe area on phones) */}
          <div className="px-3 pt-1 pb-[max(0.4rem,env(safe-area-inset-bottom))] sm:py-1 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500 shrink-0">
            <span>iRA Synergy Pvt. Ltd. • Price on Request</span>
            <a
              href={`mailto:${companyInfo.email}`}
              className="hover:text-ira-primary font-medium"
            >
              {companyInfo.email}
            </a>
          </div>
      </div>
    </>
  );
}

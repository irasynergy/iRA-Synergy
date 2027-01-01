"use client";

import { useState, memo, type ReactNode } from "react";
import Link from "next/link";
import {
  FileDown,
  ExternalLink,
  Send,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { companyInfo } from "@/data/company";
import type {
  ProductSummaryCard,
  ComparisonPayload,
  SupportedLanguage,
} from "@/lib/ai/knowledge";

function renderInlineFormatting(line: string, keyPrefix: string): ReactNode[] {
  // Parse **bold**, *italic*, `code`, and [label](url) safely without dangerouslySetInnerHTML
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = line.split(regex);
  return parts.map((segment, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (segment.startsWith("**") && segment.endsWith("**")) {
      return (
        <strong key={key} className="font-semibold text-gray-900">
          {renderInlineFormatting(segment.slice(2, -2), key)}
        </strong>
      );
    }
    if (segment.startsWith("*") && segment.endsWith("*") && segment.length > 2) {
      return (
        <em key={key} className="italic">
          {segment.slice(1, -1)}
        </em>
      );
    }
    if (segment.startsWith("`") && segment.endsWith("`")) {
      return (
        <code
          key={key}
          className="px-1 py-0.5 rounded bg-emerald-50 text-ira-primary text-[12px] font-mono"
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = segment.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2];
      const isSafeUrl =
        href.startsWith("/") ||
        href.startsWith("https://") ||
        href.startsWith("http://") ||
        href.startsWith("mailto:");
      if (!isSafeUrl) return <span key={key}>{label}</span>;
      const isPdf = href.toLowerCase().endsWith(".pdf");
      if (href.startsWith("/") && !isPdf) {
        return (
          <Link
            key={key}
            href={href}
            className="text-ira-primary font-medium underline underline-offset-2 hover:text-ira-accent"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ira-primary font-medium underline underline-offset-2 hover:text-ira-accent"
        >
          {label}
        </a>
      );
    }
    return <span key={key}>{segment}</span>;
  });
}

const BADGE_PILL_STYLES: Record<string, string> = {
  "IRA'S Learn": "bg-blue-700 text-white",
  "IRA'S Eco": "bg-emerald-600 text-white",
  "IRA'S Renew": "bg-amber-600 text-white",
  "IRA'S Care": "bg-rose-600 text-white",
  "IRA'S PlayFit": "bg-teal-600 text-white",
  "IRA'S Urban": "bg-slate-800 text-white",
};

export const SafeFormattedText = memo(function SafeFormattedText({
  text,
}: {
  text: string;
}) {
  const blocks = text.split(/\n{2,}/);
  const bulletRe = /^(?:[-•*])\s+/;
  const headingRe = /^#{1,4}\s+/;
  const hrRe = /^-{3,}$/;

  return (
    <div className="space-y-2 text-[13.5px] leading-relaxed text-gray-800">
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n").filter((l) => l.trim().length > 0);
        if (lines.length === 1 && hrRe.test(lines[0].trim())) {
          return <hr key={bIdx} className="border-gray-200 my-1.5" />;
        }

        const allBullets =
          lines.length > 0 && lines.every((l) => bulletRe.test(l.trim()));

        if (allBullets) {
          return (
            <ul key={bIdx} className="space-y-1 pl-4 list-disc marker:text-ira-accent">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {renderInlineFormatting(line.trim().replace(bulletRe, ""), `${bIdx}-${lIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        // Mixed headings, rules, paragraphs, and bullets inside a block
        return (
          <div key={bIdx} className="space-y-1">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (hrRe.test(trimmed)) {
                return <hr key={lIdx} className="border-gray-200 my-1.5" />;
              }
              if (headingRe.test(trimmed)) {
                return (
                  <h4 key={lIdx} className="font-semibold text-[13.5px] text-ira-primary-dark pt-0.5">
                    {renderInlineFormatting(trimmed.replace(headingRe, ""), `${bIdx}-${lIdx}`)}
                  </h4>
                );
              }
              if (bulletRe.test(trimmed)) {
                return (
                  <div key={lIdx} className="flex items-start gap-1.5 pl-1">
                    <span className="text-ira-accent font-bold mt-0.5">•</span>
                    <span>
                      {renderInlineFormatting(trimmed.replace(bulletRe, ""), `${bIdx}-${lIdx}`)}
                    </span>
                  </div>
                );
              }
              return <p key={lIdx}>{renderInlineFormatting(trimmed, `${bIdx}-${lIdx}`)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
});

export const AssistantProductCard = memo(function AssistantProductCard({
  product,
  onRequestQuote,
}: {
  product: ProductSummaryCard;
  onRequestQuote: (productName: string) => void;
}) {
  return (
    <div className="rounded-xl border border-emerald-100 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="flex gap-3 p-2.5">
        <div className="w-16 h-16 shrink-0 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center flex-wrap gap-1">
            <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-ira-primary bg-emerald-50 px-1.5 py-0.5 rounded">
              {product.category}
            </span>
            {product.badge && (
              <span
                className={`inline-block text-[9.5px] font-bold tracking-wide px-1.5 py-0.5 rounded-full ${
                  BADGE_PILL_STYLES[product.badge] || "bg-ira-primary text-white"
                }`}
              >
                {product.badge}
              </span>
            )}
          </div>
          <h4 className="text-[13px] font-semibold text-gray-900 leading-snug mt-0.5 line-clamp-2">
            {product.name}
          </h4>
          {product.topSpecs.length > 0 && (
            <div className="mt-1 space-y-0.5">
              {product.topSpecs.slice(0, 2).map((spec, i) => (
                <p key={i} className="text-[11px] text-gray-600 truncate">
                  <span className="font-medium text-gray-800">{spec.label}:</span>{" "}
                  {spec.value}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 px-2.5 pb-2.5 pt-1.5 border-t border-gray-100 bg-gray-50/60">
        <Link
          href={product.url}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-md bg-white border border-gray-200 text-[12px] sm:text-[11px] font-medium text-gray-700 hover:border-ira-primary hover:text-ira-primary transition-colors touch-manipulation"
        >
          <ExternalLink className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
          View Product
        </Link>
        {product.brochureUrl && (
          <a
            href={product.brochureUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-md bg-white border border-emerald-200 text-[12px] sm:text-[11px] font-medium text-ira-primary hover:bg-emerald-50 transition-colors touch-manipulation"
          >
            <FileDown className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            Brochure PDF
          </a>
        )}
        <button
          type="button"
          onClick={() => onRequestQuote(product.name)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-md bg-ira-primary text-white text-[12px] sm:text-[11px] font-medium hover:bg-ira-accent transition-colors ml-auto cursor-pointer touch-manipulation"
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
          Get Quote
        </button>
      </div>
    </div>
  );
});

export const AssistantCompareTable = memo(function AssistantCompareTable({
  comparison,
  onRequestQuote,
}: {
  comparison: ComparisonPayload;
  onRequestQuote: (productNames: string) => void;
}) {
  return (
    <div className="rounded-xl border border-emerald-100 bg-white overflow-hidden shadow-sm">
      <div className="sm:hidden px-2.5 py-1 bg-emerald-50/70 border-b border-emerald-100 text-[10.5px] font-medium text-ira-primary text-center">
        ← Swipe table to compare →
      </div>
      <div className="overflow-x-auto overscroll-x-contain">
        <table className="w-full text-left text-[11px] border-collapse">
          <thead>
            <tr className="bg-emerald-50 border-b border-emerald-100">
              <th className="sticky left-0 z-10 bg-emerald-50 p-2 font-semibold text-ira-primary-dark whitespace-nowrap shadow-[1px_0_0_#d1fae5]">
                Specification
              </th>
              {comparison.products.map((p) => (
                <th
                  key={p.slug}
                  className="p-2 font-semibold text-gray-900 min-w-[130px] align-top"
                >
                  <Link href={p.url} className="hover:text-ira-primary hover:underline">
                    {p.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            <tr>
              <td className="sticky left-0 z-10 p-2 font-medium text-gray-600 bg-gray-50 shadow-[1px_0_0_#e5e7eb]">Category</td>
              {comparison.products.map((p) => (
                <td key={p.slug} className="p-2 text-gray-800">
                  {p.category}
                </td>
              ))}
            </tr>
            {comparison.specLabels.map((label) => (
              <tr key={label}>
                <td className="sticky left-0 z-10 p-2 font-medium text-gray-600 bg-gray-50 shadow-[1px_0_0_#e5e7eb]">
                  {label}
                </td>
                {comparison.products.map((p) => (
                  <td key={p.slug} className="p-2 text-gray-800 align-top">
                    {p.specs[label] || "—"}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="sticky left-0 z-10 p-2 font-medium text-gray-600 bg-gray-50 shadow-[1px_0_0_#e5e7eb]">Pricing</td>
              {comparison.products.map((p) => (
                <td key={p.slug} className="p-2 text-ira-primary font-medium">
                  On Request
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 border-t border-gray-100 bg-gray-50/60">
        <span className="text-[10.5px] text-gray-500">MOQ: 1 Unit</span>
        <button
          type="button"
          onClick={() =>
            onRequestQuote(comparison.products.map((p) => p.name).join(" vs "))
          }
          className="px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-md bg-ira-primary text-white text-[12px] sm:text-[11px] font-medium hover:bg-ira-accent transition-colors cursor-pointer touch-manipulation"
        >
          Request Quote
        </button>
      </div>
    </div>
  );
});

const FORM_LABELS: Record<
  SupportedLanguage,
  {
    title: string;
    name: string;
    phone: string;
    email: string;
    org: string;
    product: string;
    requirement: string;
    submit: string;
    sending: string;
    successTitle: string;
    successBody: string;
    whatsappBtn: string;
  }
> = {
  en: {
    title: "Request a Quotation",
    name: "Full Name *",
    phone: "Phone / WhatsApp *",
    email: "Email (optional)",
    org: "City / Organization",
    product: "Product of Interest",
    requirement: "Quantity / capacity / details",
    submit: "Send Enquiry",
    sending: "Sending...",
    successTitle: "Enquiry Sent!",
    successBody:
      "Thank you! Our team at info@irasynergy.com will contact you shortly.",
    whatsappBtn: "Chat on WhatsApp",
  },
  hi: {
    title: "कोटेशन का अनुरोध करें",
    name: "पूरा नाम *",
    phone: "फोन / WhatsApp नंबर *",
    email: "ईमेल (वैकल्पिक)",
    org: "शहर / संस्था",
    product: "प्रोडक्ट का नाम",
    requirement: "मात्रा / क्षमता / विवरण",
    submit: "इंक्वायरी भेजें",
    sending: "भेजा जा रहा है...",
    successTitle: "इंक्वायरी मिल गई!",
    successBody:
      "धन्यवाद! हमारी टीम info@irasynergy.com से जल्द ही आपसे संपर्क करेगी।",
    whatsappBtn: "WhatsApp पर बात करें",
  },
  mr: {
    title: "कोटेशनसाठी विनंती करा",
    name: "पूर्ण नाव *",
    phone: "फोन / WhatsApp नंबर *",
    email: "ईमेल (ऐच्छिक)",
    org: "शहर / संस्था",
    product: "उत्पादनाचे नाव",
    requirement: "संख्या / क्षमता / तपशील",
    submit: "चौकशी पाठवा",
    sending: "पाठवत आहे...",
    successTitle: "चौकशी पाठवली!",
    successBody:
      "धन्यवाद! आमची टीम info@irasynergy.com वरून लवकरच संपर्क साधेल.",
    whatsappBtn: "WhatsApp वर बोला",
  },
  hinglish: {
    title: "Quotation Request Karein",
    name: "Full Name *",
    phone: "Phone / WhatsApp *",
    email: "Email (optional)",
    org: "City / Company / School",
    product: "Product Name",
    requirement: "Quantity / capacity / requirement",
    submit: "Enquiry Bhejein",
    sending: "Bhej rahe hain...",
    successTitle: "Enquiry Mil Gayi!",
    successBody:
      "Thank you! Hamari team info@irasynergy.com se jald hi contact karegi.",
    whatsappBtn: "WhatsApp par Chat Karein",
  },
};

export function InlineEnquiryForm({
  defaultProduct,
  language,
}: {
  defaultProduct?: string;
  language: SupportedLanguage;
}) {
  const labels = FORM_LABELS[language] || FORM_LABELS.en;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [product, setProduct] = useState(defaultProduct || "");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2 || phone.trim().length < 7) {
      setError("Please enter your name and valid phone number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city: city.trim(),
          product: product.trim() || "General Enquiry",
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not submit enquiry. Please try WhatsApp.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Network error. Please try WhatsApp below.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waText = encodeURIComponent(
      `Hi iRA Synergy, I just submitted an enquiry for ${product || "your products"}. Name: ${name}, Phone: ${phone}.`
    );
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center space-y-2">
        <CheckCircle2 className="w-7 h-7 text-ira-primary mx-auto" />
        <p className="text-[13px] font-semibold text-ira-primary-dark">
          {labels.successTitle}
        </p>
        <p className="text-[12px] text-gray-700">{labels.successBody}</p>
        <a
          href={`https://wa.me/${companyInfo.whatsapp}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-[12px] font-medium hover:bg-[#1EBE5D] transition-colors"
        >
          <WhatsAppIcon className="w-3.5 h-3.5" />
          {labels.whatsappBtn}
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-emerald-200 bg-white p-3 space-y-2 shadow-sm"
    >
      <p className="text-[12.5px] font-semibold text-ira-primary-dark flex items-center gap-1.5">
        <Send className="w-3.5 h-3.5 text-ira-accent" />
        {labels.title}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-1.5">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={labels.name}
          className="w-full px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-gray-200 text-[16px] sm:text-[12px] focus:outline-none focus:border-ira-primary touch-manipulation"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={labels.phone}
          className="w-full px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-gray-200 text-[16px] sm:text-[12px] focus:outline-none focus:border-ira-primary touch-manipulation"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={labels.email}
          className="w-full px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-gray-200 text-[16px] sm:text-[12px] focus:outline-none focus:border-ira-primary touch-manipulation"
        />
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder={labels.org}
          className="w-full px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-gray-200 text-[16px] sm:text-[12px] focus:outline-none focus:border-ira-primary touch-manipulation"
        />
        <input
          type="text"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder={labels.product}
          className="w-full sm:col-span-2 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-gray-200 text-[16px] sm:text-[12px] focus:outline-none focus:border-ira-primary touch-manipulation"
        />
        <textarea
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={labels.requirement}
          className="w-full sm:col-span-2 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-gray-200 text-[16px] sm:text-[12px] focus:outline-none focus:border-ira-primary resize-none touch-manipulation"
        />
      </div>
      {error && <p className="text-[11px] text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-lg bg-ira-primary hover:bg-ira-accent text-white text-[13px] sm:text-[12px] font-semibold transition-colors disabled:opacity-60 cursor-pointer touch-manipulation"
      >
        {submitting ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            {labels.sending}
          </>
        ) : (
          <>
            <Send className="w-3.5 h-3.5" />
            {labels.submit}
          </>
        )}
      </button>
    </form>
  );
}

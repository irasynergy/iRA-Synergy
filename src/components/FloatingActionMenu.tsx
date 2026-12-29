"use client";

import { Phone, Mail, ArrowUp } from "lucide-react";
import { companyInfo } from "@/data/company";
import { useState, useEffect } from "react";
import ChatWidget from "@/components/chat/ChatWidget";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export default function FloatingActionMenu() {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const checkScrollTop = () => {
      if (window.scrollY > 400) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };
    window.addEventListener('scroll', checkScrollTop);
    return () => window.removeEventListener('scroll', checkScrollTop);
  }, []);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (document.documentElement) {
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (document.body) {
      document.body.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed z-50 bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-7 right-3 sm:right-4 md:right-7 flex flex-col items-center gap-2 sm:gap-2.5">
      
      {/* Back To Top Button */}
      <button 
        onClick={scrollTop}
        className={`flex items-center justify-center shadow-lg transition-all duration-300 hover:bg-ira-primary hover:-translate-y-1 w-10 h-10 md:w-11 md:h-11 bg-gray-900 text-white rounded-full touch-manipulation ${
          showScroll ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-50 pointer-events-none absolute bottom-0'
        }`}
        aria-label="Back to top"
      >
        <ArrowUp size={20} className="md:w-5 md:h-5" />
      </button>

      {/* Email Button */}
      <a 
        href={`mailto:${companyInfo.email}`}
        aria-label="Email Us"
        className="flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 w-11 h-11 md:w-12 md:h-12 bg-amber-500 hover:bg-amber-600 text-white rounded-full touch-manipulation"
      >
        <Mail size={20} className="md:w-5 md:h-5" />
      </a>

      {/* Call Button */}
      <a 
        href={`tel:${companyInfo.phone.replace(/[^0-9+]/g, '')}`}
        aria-label="Call Us"
        className="flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 w-11 h-11 md:w-12 md:h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full touch-manipulation"
      >
        <Phone size={20} className="md:w-5 md:h-5" />
      </a>

      {/* WhatsApp Button */}
      <a 
        href={`https://wa.me/${companyInfo.whatsapp}`}
        target="_blank" 
        rel="noopener noreferrer"
        aria-label="WhatsApp Us"
        title="WhatsApp Us"
        className="relative group flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 w-12 h-12 md:w-14 md:h-14 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-full touch-manipulation"
      >
        <WhatsAppIcon className="w-6 h-6 md:w-7 md:h-7" />
        <span className="hidden sm:flex items-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute right-full mr-3 px-3 py-1.5 rounded-lg bg-gray-900 text-white text-[12px] font-medium whitespace-nowrap shadow-lg">
          WhatsApp Us
        </span>
      </a>

      {/* iRA Assistant Chatbot Button */}
      <ChatWidget />

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shield, Instagram } from "lucide-react";
import { motion } from "motion/react";

interface FooterProps {
  onScrollToSection: (sectionId: string) => void;
}

export default function Footer({ onScrollToSection }: FooterProps) {
  const links = [
    { label: "Home", id: "hero-sec" },
    { label: "Features", id: "features-sec" },
    { label: "Community", id: "about-sec" },
    { label: "Safe Spaces", id: "about-sec" },
    { label: "Download", id: "join-sec" },
  ];

  return (
    <footer className="bg-noir text-ivory pt-16 pb-12 px-6 md:px-12 lg:px-24 select-none relative z-15">
      
      {/* Top Hairline Rule */}
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent mb-12" />

      {/* Main Footer Row */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Bottom Left Wordmark */}
        <div 
          onClick={() => onScrollToSection("hero-sec")}
          className="flex items-center gap-2 cursor-pointer interactive-element group"
        >
          <Shield className="w-4 h-4 text-gold stroke-1" />
          <span className="text-ivory font-display tracking-[0.2em] text-xs uppercase group-hover:text-gold transition-colors duration-300">
            SHEILD
          </span>
        </div>

        {/* Muted Navigation List */}
        <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          {links.map((link) => (
            <button
              key={link.label}
              onClick={() => onScrollToSection(link.id)}
              className="font-sans text-[10px] tracking-[0.2em] uppercase text-ivory/50 hover:text-gold transition-colors duration-300 cursor-pointer interactive-element"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Outlined Social Icons (Bottom-Right) */}
        <div className="flex items-center gap-4">
          <a
            href="#"
            aria-label="Instagram link"
            className="w-8 h-8 rounded-full border border-white/5 hover:border-gold/30 flex items-center justify-center text-ivory/40 hover:text-gold transition-all duration-300 interactive-element"
          >
            <Instagram className="w-3.5 h-3.5 stroke-[1.25]" />
          </a>
          <a
            href="#"
            aria-label="Pinterest link"
            className="w-8 h-8 rounded-full border border-white/5 hover:border-gold/30 flex items-center justify-center text-ivory/40 hover:text-gold transition-all duration-300 interactive-element text-[10px] font-sans tracking-tight font-light"
          >
            PIN
          </a>
          <a
            href="#"
            aria-label="TikTok link"
            className="w-8 h-8 rounded-full border border-white/5 hover:border-gold/30 flex items-center justify-center text-ivory/40 hover:text-gold transition-all duration-300 interactive-element text-[9px] font-sans tracking-tight font-light"
          >
            TOK
          </a>
        </div>

      </div>

      {/* Under-Footer Fine Print Row */}
      <div className="mt-12 flex flex-col md:flex-row items-center justify-between gap-4 text-[9px] tracking-widest text-[#888888] font-mono border-t border-white/5 pt-6">
        <p>© {new Date().getFullYear()} SHEILD ATELIER. INCITATING FREE STEPS WORLDWIDE.</p>
        <p className="flex items-center gap-2">
          <span>COUTURE SECURITY GRID</span>
          <span className="w-1 h-1 rounded-full bg-gold" />
          <span>ALL RIGHTS PRESERVED</span>
        </p>
      </div>
    </footer>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { FEATURE_CARDS } from "../data";
import { ShieldAlert, MapPin, Hourglass, Users } from "lucide-react";

export default function FeaturesSection() {
  // Icon rendering selector based on string identifier
  const renderIcon = (name: string) => {
    const iconClass = "w-6 h-6 text-gold stroke-[1.25] transition-transform duration-500 group-hover:scale-110";
    switch (name) {
      case "ShieldAlert":
        return <ShieldAlert className={iconClass} />;
      case "MapPin":
        return <MapPin className={iconClass} />;
      case "Hourglass":
        return <Hourglass className={iconClass} />;
      case "Users":
        return <Users className={iconClass} />;
      default:
        return <ShieldAlert className={iconClass} />;
    }
  };

  return (
    <div
      id="features-sec"
      className="relative bg-noir text-ivory py-24 px-6 md:px-12 lg:px-24 overflow-hidden border-t border-white/5"
    >
      {/* Absolute faint accent lights */}
      <div className="absolute right-[-10%] top-[20%] w-[400px] h-[400px] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />
      <div className="absolute left-[-10%] bottom-[10%] w-[400px] h-[400px] rounded-full bg-rose/3 blur-[120px] pointer-events-none" />

      {/* Styled Heading aligned LEFT with right-extending hairline rule */}
      <div className="flex items-center gap-6 mb-16">
        <motion.h2
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="font-display font-light text-4xl md:text-6xl tracking-[0.3em] uppercase whitespace-nowrap"
        >
          OUR FEATURES
        </motion.h2>
        <div className="h-[1px] flex-grow bg-gradient-to-r from-ivory/20 to-transparent" />
      </div>

      {/* 4-Up Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10 select-none">
        {FEATURE_CARDS.map((card, idx) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: idx * 0.15 }}
            whileHover={{ 
              y: -5,
              borderColor: "rgba(232, 201, 122, 0.45)",
              boxShadow: "0 10px 30px -15px rgba(232, 201, 122, 0.15)"
            }}
            className="group relative bg-white/[0.04] p-8 rounded-xl border border-white/10 flex flex-col justify-between min-h-[280px] transition-all duration-500 hover:bg-white/[0.06] cursor-pointer interactive-element"
          >
            {/* Top Content Row */}
            <div>
              {/* Monoline Icon Top Left */}
              <div className="mb-8 w-12 h-12 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center group-hover:border-gold/30 group-hover:bg-gold/5 transition-all duration-500">
                {renderIcon(card.iconName)}
              </div>

              {/* Title in tracked-out Small Caps */}
              <h3 className="font-sans text-[11px] tracking-[0.2em] uppercase text-ivory font-semibold mb-3 group-hover:text-gold transition-colors duration-300">
                {card.title}
              </h3>

              {/* Description in light weight body font */}
              <p className="font-sans text-xs md:text-sm text-ivory/70 leading-relaxed font-light">
                {card.description}
              </p>
            </div>

            {/* Bottom-Right Stat/Detail in Light Serif Italic */}
            <div className="text-right mt-6">
              <span className="font-serif italic text-xs text-rose/80 font-light group-hover:text-gold transition-colors duration-300">
                {card.stat}
              </span>
            </div>

            {/* Faint gold backlighting on hover */}
            <div className="absolute inset-0 -z-10 bg-gold/5 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500 rounded-xl" />
          </motion.div>
        ))}
      </div>

      {/* Decorative Atelier Frame Detail */}
      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 opacity-40 text-[9px] tracking-widest uppercase font-mono border-t border-white/5 pt-6">
        <span>SECURITY DESIGN REVERBERATION</span>
        <span>ATELIER ID: 403-998</span>
        <span>VOGUE SAFETY MATRIX</span>
      </div>
    </div>
  );
}

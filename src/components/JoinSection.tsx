/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BESPOKE_IMAGES } from "../data";
import { CheckCircle2, ShieldEllipsis, Smartphone } from "lucide-react";

export default function JoinSection() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    city: "",
    platform: "iOS",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    
    setIsSubmitting(true);
    // Simulate luxury-grade SMS dispatch
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1500);
  };

  return (
    <div
      id="join-sec"
      className="relative min-h-[90vh] w-full flex items-center justify-start py-24 px-6 md:px-12 lg:px-24 overflow-hidden"
    >
      {/* Full-bleed cinematic cafe window background image */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <img
          src={BESPOKE_IMAGES.safeCafe}
          alt="Sunlit Parisian Cafe Window Sheer Custom"
          className="w-full h-full object-cover filter brightness-[0.65] contrast-[1.05]"
          referrerPolicy="no-referrer"
        />
        {/* Layered cinematic gradient for high readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-noir/95 via-noir/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-noir/40" />
      </div>

      {/* Floating Left-Aligned Frosted Glass Download Panel */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[480px] bg-zinc-950/50 backdrop-blur-xl border border-white/10 rounded-2xl p-8 md:p-12 shadow-2xl overflow-hidden"
      >
        {/* Faint gold frame accents */}
        <div className="absolute inset-px rounded-2xl border border-gold/10 pointer-events-none" />

        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.form
              key="join-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col gap-6"
            >
              {/* Header inside the panel */}
              <div>
                <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-gold font-medium mb-1 block">
                  DOWNLOAD SHEILD
                </span>
                <h3 className="font-serif text-3xl md:text-4xl text-ivory font-light leading-snug">
                  Ready to walk with <span className="italic">confidence?</span>
                </h3>
              </div>

              {/* Form Input fields */}
              <div className="flex flex-col gap-5 mt-4">
                {/* Name */}
                <div className="flex flex-col gap-1.5 relative">
                  <label className="font-sans text-[9px] tracking-[0.15em] uppercase text-ivory/50">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="E.g., Genevieve Lacroix"
                    className="w-full bg-transparent border-b border-white/15 text-sm py-2 px-1 text-ivory placeholder-ivory/20 focus:outline-none focus:border-gold transition-colors duration-300 interactive-element"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1.5 relative">
                  <label className="font-sans text-[9px] tracking-[0.15em] uppercase text-ivory/50">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+33 (0)6 1234 5678"
                    className="w-full bg-transparent border-b border-white/15 text-sm py-2 px-1 text-ivory placeholder-ivory/20 focus:outline-none focus:border-gold transition-colors duration-300 interactive-element"
                  />
                </div>

                {/* City */}
                <div className="flex flex-col gap-1.5 relative">
                  <label className="font-sans text-[9px] tracking-[0.15em] uppercase text-ivory/50">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="E.g., Paris"
                    className="w-full bg-transparent border-b border-white/15 text-sm py-2 px-1 text-ivory placeholder-ivory/20 focus:outline-none focus:border-gold transition-colors duration-300 interactive-element"
                  />
                </div>

                {/* Platform Selector buttons instead of lazy dropdown */}
                <div className="flex flex-col gap-2 mt-2">
                  <label className="font-sans text-[9px] tracking-[0.15em] uppercase text-ivory/50 block">
                    Preferred Platform
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {["iOS", "Android"].map((p) => (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setFormData({ ...formData, platform: p })}
                        className={`py-2 px-4 border text-[10px] tracking-widest uppercase rounded-md flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer interactive-element ${
                          formData.platform === p
                            ? "bg-gold/15 border-gold text-gold font-semibold shadow-lg"
                            : "bg-transparent border-white/10 text-ivory/60 hover:border-white/30"
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5 stroke-[1.5]" />
                        <span>{p} App</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submit Button - Champagne theme */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 mt-4 rounded-full bg-champagne text-noir font-sans text-xs font-semibold tracking-[0.25em] uppercase hover:bg-gold transition-all duration-500 shadow-xl flex items-center justify-center gap-2 cursor-pointer interactive-element"
              >
                {isSubmitting ? (
                  <>
                    <ShieldEllipsis className="w-4 h-4 animate-bounce" />
                    <span>Transmitting Signal...</span>
                  </>
                ) : (
                  <span>Get SHEILD Invite</span>
                )}
              </button>
            </motion.form>
          ) : (
            /* Successful Registration State */
            <motion.div
              key="joined-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="text-center py-8 flex flex-col items-center gap-6"
            >
              <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-gold animate-pulse mb-2">
                <CheckCircle2 className="w-8 h-8 stroke-[1.25]" />
              </div>
              
              <div>
                <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-gold font-medium mb-1 block">
                  WELCOME TO THE CIRCLE
                </span>
                <h3 className="font-serif text-2xl text-ivory font-light mb-4">
                  Your coordinates have been reserved, {formData.name.split(" ")[0]}.
                </h3>
                <p className="font-sans text-xs text-ivory/60 leading-relaxed font-light max-w-sm">
                  We have dispatched a secure invitation signal to <span className="text-gold font-medium">{formData.phone}</span>. 
                  Once downloaded, your phone becomes a beacon of absolute poise.
                </p>
              </div>

              <button
                onClick={() => setIsSubmitted(false)}
                className="mt-6 text-[10px] tracking-[0.2em] uppercase text-gold hover:text-ivory py-1 transition-colors duration-300 border-b border-gold/30 hover:border-white interactive-element"
              >
                ← Edit details or request again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

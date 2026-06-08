/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { TIMELINE_STEPS } from "../data";
import { ShieldCheck, CircleDot, BellRing } from "lucide-react";

export default function AboutSection() {
  return (
    <div
      id="about-sec"
      className="relative bg-noir text-ivory py-24 px-6 md:px-12 lg:px-24 overflow-hidden border-t border-white/5"
    >
      {/* Cinematic "Fade to Black" transition divider */}
      <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-transparent to-noir pointer-events-none" />

      {/* Styled Centered Page Heading flanked by Hairline Rules */}
      <div className="flex items-center justify-between gap-6 my-16">
        <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent to-ivory/20" />
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1 }}
          className="font-display font-light text-4xl md:text-6xl tracking-[0.3em] uppercase text-center shrink-0"
        >
          ABOUT SHEILD
        </motion.h2>
        <div className="h-[1px] flex-grow bg-gradient-to-l from-transparent to-ivory/20" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-start">
        
        {/* ========================================== */}
        {/* LEFT COLUMN: Editorial Text & Text Accents */}
        {/* ========================================== */}
        <div className="lg:col-span-5 flex flex-col gap-8 lg:sticky lg:top-36">
          <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-gold font-medium">
            01 / CRADLED IN SECURITY
          </span>

          <p className="font-serif text-2xl md:text-3xl text-ivory/80 leading-relaxed font-light">
            We’ve designed an unhurried, deeply personal safety experience for every woman. 
            From the first tap to the final all-clear,{" "}
            {/* Lights up on scroll */}
            <motion.span
              initial={{ color: "rgba(250,250,247,0.7)" }}
              whileInView={{ color: "#E8C97A" }}
              viewport={{ once: false, margin: "-100px" }}
              transition={{ duration: 1.2, delay: 0.3 }}
              className="font-normal inline-block"
            >
              every detail is intentional.
            </motion.span>
          </p>

          <p className="font-sans text-sm md:text-base text-ivory/60 leading-relaxed font-light">
            No fear. No isolation. Our community and technology guide you through every moment — 
            walking home, traveling alone, meeting someone new — so you leave not just feeling protected, 
            but{" "}
            {/* Lights up on scroll */}
            <motion.span
              initial={{ color: "rgba(250,250,247,0.6)", textShadow: "none" }}
              whileInView={{ color: "#E8C97A", textShadow: "0 0 10px rgba(232,201,122,0.2)" }}
              viewport={{ once: false, margin: "-100px" }}
              transition={{ duration: 1.2, delay: 0.5 }}
              className="font-sans font-medium uppercase tracking-wider"
            >
              feeling free.
            </motion.span>
          </p>

          {/* Couture-style signature credit */}
          <div className="pt-6 border-t border-white/5 flex items-center gap-4">
            <span className="font-serif italic text-xs text-rose">Designed in Paris. Dedicated globally.</span>
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-ping" />
          </div>
        </div>

        {/* ========================================== */}
        {/* RIGHT COLUMN: Interactive Scrapbook Timeline */}
        {/* ========================================== */}
        <div className="lg:col-span-7 relative pl-4 md:pl-12">
          
          {/* Vertical Hairline Rule */}
          <div className="absolute left-0 lg:left-6 top-4 bottom-4 w-[1px] bg-gradient-to-b from-gold/50 via-white/10 to-transparent" />

          {/* Timeline Nodes */}
          <div className="flex flex-col gap-24">
            {TIMELINE_STEPS.map((step, idx) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: idx * 0.2 }}
                className="relative pl-6 lg:pl-12 group"
              >
                {/* Node indicator with pulsing aura */}
                <div className="absolute left-[-24px] lg:left-[-18px] top-1.5 z-10 flex items-center justify-center">
                  <span className="absolute w-5 h-5 rounded-full bg-gold/10 border border-gold/40 animate-ping" />
                  <span className="w-2.5 h-2.5 rounded-full bg-gold border border-noir shadow-lg z-25" />
                </div>

                {/* Step Metadata Label */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-[10px] tracking-widest text-gold uppercase font-semibold">
                    {step.stepNumber}
                  </span>
                  <span className="w-4 h-[1px] bg-gold/30" />
                </div>

                {/* Step Content */}
                <h3 className="font-serif text-3xl font-light text-ivory tracking-wide mb-3">
                  {step.title}
                </h3>
                
                <p className="font-sans text-xs md:text-sm text-ivory/70 leading-relaxed font-light mb-6 max-w-lg">
                  {step.description}
                </p>

                {/* Custom Interactive Scrapbook Photo Cluster */}
                <div className="relative h-[250px] w-full max-w-[420px] mt-8 select-none">
                  
                  {/* Photo 1: Base Anchor card (slightly tilted left) */}
                  <motion.div
                    className="absolute left-2 top-0 w-[180px] aspect-[4/3] bg-white p-2 rounded-xs shadow-xl border border-white/10 z-10 hover:z-25"
                    style={{ rotate: "-3deg" }}
                    whileHover={{
                      rotate: "-6deg",
                      scale: 1.05,
                      x: -12,
                      transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
                    }}
                  >
                    <div className="w-full h-full overflow-hidden bg-zinc-950">
                      <img
                        src={step.photos[0]}
                        alt={`${step.title} detail A`}
                        className="w-full h-full object-cover filter brightness-95"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[7px] text-zinc-400 font-mono tracking-tighter">
                      <span>SHEILD / PLAIN-FRAME</span>
                      <span>SEC_0{idx + 1}</span>
                    </div>
                  </motion.div>

                  {/* Photo 2: Secondary Offset card (slightly tilted right and offset down) */}
                  <motion.div
                    className="absolute right-4 bottom-2 w-[190px] aspect-[4/3] bg-white p-2 rounded-xs shadow-xl border border-white/10 z-20 hover:z-25"
                    style={{ rotate: "4deg" }}
                    whileHover={{
                      rotate: "8deg",
                      scale: 1.05,
                      x: 12,
                      transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
                    }}
                  >
                    <div className="relative w-full h-full overflow-hidden bg-zinc-950">
                      <img
                        src={step.photos[1]}
                        alt={`${step.title} detail B`}
                        className="w-full h-full object-cover filter brightness-[0.85] sepia-[0.1]"
                        referrerPolicy="no-referrer"
                      />

                      {/* Custom UI Overlays to mimic phone mockups requested in Step 1/2/3 brief */}
                      {idx === 0 && (
                        <div className="absolute inset-x-2 bottom-2 p-1.5 rounded-sm bg-noir/90 border border-white/15 text-[6px] tracking-wide text-white/90">
                          <p className="font-mono text-gold mb-0.5">✔ CIRCLE ENGAGED</p>
                          <p className="text-white/60">3 Confidantes active</p>
                        </div>
                      )}
                      
                      {idx === 1 && (
                        <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-gold text-noir text-[5px] tracking-widest uppercase font-bold">
                          ★ SHEILD VERIFIED
                        </div>
                      )}

                      {idx === 2 && (
                        <div className="absolute inset-x-2 top-2 p-1.5 rounded-sm bg-noir/90 border border-white/15 text-[6px] tracking-wide text-rose flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-rose animate-ping shrink-0" />
                          <span>SAFE ARRIVAL CONFIRMED</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[7px] text-zinc-400 font-mono tracking-tighter">
                      <span>VERIFIED RESCUE PORTAL</span>
                      <span>AUT_MET_0{step.id}</span>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

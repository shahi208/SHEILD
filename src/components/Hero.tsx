/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { POLAROID_CARDS, BESPOKE_IMAGES } from "../data";
import { Instagram, Play, Sparkles, X, Pause, Volume2, VolumeX } from "lucide-react";
import { PolaroidCard } from "../types";

interface HeroProps {
  onScrollToSection: (sectionId: string) => void;
}

export default function Hero({ onScrollToSection }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [activeVideoCard, setActiveVideoCard] = useState<PolaroidCard | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  // Scroll bindings for the parallax motion system
  const { scrollY } = useScroll();

  // Background translates up at 0.3x scroll
  const bgY = useTransform(scrollY, [0, 1000], ["0%", "30%"]);
  // "SHEILD" display typography translates at 0.5x scroll
  const textY = useTransform(scrollY, [0, 1000], ["0%", "50%"]);
  // Polaroid strip drifts left at 0.4x scroll speed
  const stripX = useTransform(scrollY, [0, 1000], ["0px", "-280px"]);

  // Floating dots/nodes animation pattern representing the protective network
  const networkNodes = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    x: Math.sin(i * 1.5) * 40 + i * 6 + "%",
    y: Math.cos(i * 2) * 35 + 50 + "%",
    size: (i % 3) + 2,
    delay: i * 0.4,
  }));

  return (
    <div
      ref={containerRef}
      id="hero-sec"
      className="relative min-h-screen w-full bg-noir overflow-hidden flex flex-col justify-between pt-24 pb-12 select-none"
    >
      {/* ========================================== */}
      {/* 1. BACKGROUND PLANE: Cinematic Parallax Image */}
      {/* ========================================== */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 w-full h-[120%] pointer-events-none z-0"
      >
        <img
          src={BESPOKE_IMAGES.heroBg}
          alt="Parisian Boulevard Golden Hour"
          className="w-full h-full object-cover filter brightness-[0.75] sepia-[0.15] contrast-[1.05]"
          referrerPolicy="no-referrer"
        />
        {/* Cinematic gradient vignette - layered over */}
        <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/40 to-noir/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-noir/30 via-transparent to-noir/50" />
      </motion.div>

      {/* Connection Network Constellation Overlay */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-hidden opacity-35">
        <svg className="absolute inset-0 w-full h-full">
          {/* Subtle connecting lines */}
          <motion.path
            d="M 100 200 Q 300 150 500 400 T 900 300 T 1200 600"
            fill="none"
            stroke="rgba(232, 201, 122, 0.2)"
            strokeWidth="1"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 4, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
          />
          <motion.path
            d="M 200 650 Q 600 500 800 700 T 1300 400"
            fill="none"
            stroke="rgba(242, 196, 206, 0.15)"
            strokeWidth="0.75"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 5, ease: "linear", repeat: Infinity, repeatType: "reverse", delay: 1 }}
          />
        </svg>

        {/* Floating golden/rose nodes */}
        {networkNodes.map((node) => (
          <motion.div
            key={node.id}
            className="absolute rounded-full"
            style={{
              left: node.x,
              top: node.y,
              width: node.size,
              height: node.size,
              backgroundColor: node.id % 2 === 0 ? "rgba(232, 201, 122, 0.6)" : "rgba(242, 196, 206, 0.5)",
              boxShadow: node.id % 2 === 0 ? "0 0 8px rgba(232, 201, 122, 0.4)" : "none",
            }}
            animate={{
              y: [0, -15, 0],
              opacity: [0.3, 0.9, 0.3],
            }}
            transition={{
              duration: 4 + (node.id % 3),
              repeat: Infinity,
              delay: node.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* ========================================== */}
      {/* 2. MID-GROUND PLANE: Display Typography      */}
      {/* ========================================== */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none z-10 w-full overflow-hidden flex justify-center">
        <motion.h1
          style={{ y: textY }}
          className="text-ivory font-display tracking-[0.25em] leading-none uppercase select-none text-center cus-outline whitespace-nowrap"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Stretching type representation */}
          <span className="block text-[22vw] font-extralight tracking-[0.25em] opacity-80 backdrop-blur-[1px] bg-clip-text text-transparent bg-gradient-to-b from-ivory to-ivory/10">
            SHEILD
          </span>
        </motion.h1>
      </div>

      {/* ========================================== */}
      {/* 3. FOREGROUND PLANE: Human Anchor & Overlays */}
      {/* ========================================== */}
      {/* Solitary silhouette - right-anchored portrait detail mimicking Vogue editorial */}
      <div className="absolute right-0 bottom-0 md:right-10 lg:right-20 md:bottom-2 z-20 pointer-events-none max-w-[320px] lg:max-w-[420px] hidden md:block">
        <div className="relative group p-4 border border-white/5 bg-noir/20 backdrop-blur-sm rounded-xl">
          {/* Offset visual frame */}
          <div className="absolute inset-0 border border-gold/15 rounded-xl translate-x-2 translate-y-2 pointer-events-none transition-transform duration-700" />
          
          <img
            src="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=600"
            alt="Human Anchor Confidence walking"
            className="w-full h-auto grayscale-[0.1] contrast-[1.05] filter sepia-[0.1] rounded-lg"
            referrerPolicy="no-referrer"
          />

          {/* Tiny gold safety pin brooch detail representing Parisian protection */}
          <div className="absolute top-8 right-8 z-30 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-noir/80 border border-gold/30 shadow-lg">
            <Sparkles className="w-3 h-3 text-gold animate-pulse" />
            <span className="text-[8px] font-sans tracking-[0.2em] text-gold uppercase font-medium">PROTECTIVE ATELIER</span>
          </div>

          <div className="mt-3 text-right">
            <p className="font-serif italic text-xs text-ivory/80">"CONFIDENT & UNHAMPERED"</p>
            <p className="font-sans text-[8px] tracking-[0.15em] text-ivory/40 uppercase mt-0.5">PARISIAN BOULEVARD — AT DUSK</p>
          </div>
        </div>

        {/* Trailing silk scarf graphic metaphor (soft pink / gold sheer lines) */}
        <div className="absolute -left-10 bottom-12 w-2 h-44 border-l border-b border-rose/30 rounded-bl-3xl opacity-60" />
        <div className="absolute -left-16 bottom-20 w-3 h-32 border-l border-b border-gold/25 rounded-bl-2xl opacity-40" />
      </div>

      {/* Vertical Social Rails (Right edge) */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-6 z-30 hidden md:flex">
        <span className="w-[1px] h-12 bg-ivory/10" />
        <a href="#" className="text-ivory/40 hover:text-gold transition-colors duration-300 interactive-element">
          <Instagram className="w-4 h-4 stroke-[1.25]" />
        </a>
        <a href="#" className="text-ivory/40 hover:text-gold transition-colors duration-300 interactive-element">
          <span className="font-sans text-[9px] tracking-widest uppercase rotate-90 my-2 block">PIN</span>
        </a>
        <a href="#" className="text-ivory/40 hover:text-gold transition-colors duration-300 interactive-element">
          <span className="font-sans text-[9px] tracking-widest uppercase rotate-90 my-2 block">X</span>
        </a>
        <span className="w-[1px] h-12 bg-ivory/10" />
      </div>

      {/* Floating Header Tagline (Left top) */}
      <div className="px-6 md:px-12 pt-8 z-20 pointer-events-none">
        <div className="max-w-md">
          <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-gold/80 font-medium">COUTURE URBAN PROTECTION</p>
          <p className="font-serif text-3xl md:text-4xl text-ivory font-light leading-snug mt-2">
            The quiet authority of knowing <span className="italic relative font-normal text-rose">someone has your back.</span>
          </p>
        </div>
      </div>

      {/* ========================================== */}
      {/* 4. HORIZONTAL STRIP OF 5 POLAROIDS         */}
      {/* ========================================== */}
      <div className="w-full overflow-hidden py-4 z-20 mt-auto pl-6 md:pl-12 flex flex-col gap-6">
        <div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-ivory/40 block mb-2">PROTECTION HARMONY</span>
          <div className="w-20 h-[1px] bg-gold/30" />
        </div>

        {/* Track holding the absolute drifting polaroids */}
        <div className="relative w-full flex items-center">
          <motion.div
            style={{ x: stripX }}
            className="flex gap-6 pr-12"
          >
            {POLAROID_CARDS.map((card, idx) => (
              <motion.div
                key={card.id}
                onMouseEnter={() => setHoveredCard(card.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => {
                  setActiveVideoCard(card);
                  setIsPlaying(true);
                }}
                whileHover={{ y: -8 }}
                className="relative flex-shrink-0 w-[240px] bg-[#121212] p-3 shadow-2xl rounded-sm border border-white/5 transition-all duration-500 hover:border-gold/40 cursor-pointer interactive-element group"
                style={{
                  rotate: idx % 2 === 0 ? "1deg" : "-1.5deg",
                }}
              >
                {/* Visual Frame Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-noir rounded-xs mb-3">
                  <img
                    src={card.imageUrl}
                    alt={card.caption}
                    className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
                      hoveredCard === card.id ? "filter saturate-100 contrast-[1.05] opacity-0" : "filter saturate-50 contrast-95 opacity-100"
                    }`}
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Hover looping video stream */}
                  {hoveredCard === card.id && (
                    <video
                      src={card.videoUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover z-10 transition-opacity duration-300"
                    />
                  )}
                  
                  {/* Subtle Video Icon or glowing trigger */}
                  <div className="absolute inset-0 bg-gradient-to-t from-noir/70 via-transparent to-transparent opacity-60 pointer-events-none z-15" />
                  
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-noir/70 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-gold transition-colors duration-300 z-20">
                    <Play className="w-2.5 h-2.5 text-ivory group-hover:text-noir fill-current ml-0.5" />
                  </div>

                  {/* Polaroid Index caption */}
                  <span className="absolute bottom-2 right-2 font-mono text-[9px] text-ivory/60 tracking-wider z-20">
                    {card.numberLabel}
                  </span>
                </div>

                {/* Polaroid Text & Info */}
                <div className="flex flex-col gap-1 min-h-[48px]">
                  <span className="font-sans text-[10px] tracking-[0.16em] uppercase text-gold font-medium font-display">
                    {card.caption}
                  </span>
                  <p className="font-serif text-[11px] text-ivory/70 leading-relaxed font-light italic">
                    {card.details}
                  </p>
                </div>

                {/* Subtle back glowing bubble */}
                <div className="absolute -inset-px -z-10 bg-gold/10 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 rounded-sm" />
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Foreground strip action and description info */}
        <div className="flex flex-wrap items-center justify-between gap-4 pr-12 mt-2">
          <p className="font-sans text-[10px] tracking-[0.15em] text-ivory/30 uppercase max-w-sm">
            ✦ Swipe, hover or hold to preview live guardian stream interactions.
          </p>

          {/* Chunky Download the App button */}
          <button
            onClick={() => onScrollToSection("join-sec")}
            className="relative px-8 py-3 rounded-full bg-champagne text-noir font-sans text-xs font-semibold tracking-[0.2em] uppercase overflow-hidden cursor-pointer interactive-element group"
          >
            {/* Backdrop filling up animation context */}
            <span className="absolute inset-0 bg-gradient-to-t from-gold to-orange-300 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out -z-1" />
            <span className="relative z-10 flex items-center gap-2 group-hover:text-noir transition-colors duration-300 text-noir">
              <span>Download the App</span>
              <span className="text-sm font-normal">→</span>
            </span>
          </button>
        </div>
      </div>

      {/* Immersive Lightbox Video Player Modal */}
      <AnimatePresence>
        {activeVideoCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 md:p-8"
            onClick={() => setActiveVideoCard(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-[#090909] rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col md:flex-row"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveVideoCard(null)}
                className="absolute top-4 right-4 z-30 p-2 rounded-full bg-noir/80 border border-white/10 text-ivory hover:bg-gold hover:text-noir transition-all duration-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Main Video Port - Left Side (or Full on small screens) */}
              <div className="relative flex-1 bg-black aspect-video md:aspect-auto md:max-h-[500px] flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  src={activeVideoCard.videoUrl}
                  autoPlay={isPlaying}
                  muted={isMuted}
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />

                {/* Subtitle / HUD overlay */}
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2 pointer-events-none">
                  <span className="w-2 h-2 rounded-full bg-rose animate-pulse" />
                  <span className="font-mono text-[9px] uppercase tracking-widest text-ivory/80 bg-black/40 px-2 py-0.5 rounded-sm">
                    LIVE GUARDIAN FEED
                  </span>
                </div>

                {/* Inner Video Custom Controls HUD */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/8 w-full to-transparent flex items-center justify-between gap-4 z-20">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (videoRef.current) {
                          if (isPlaying) {
                            videoRef.current.pause();
                          } else {
                            videoRef.current.play();
                          }
                          setIsPlaying(!isPlaying);
                        }
                      }}
                      className="p-1.5 rounded-full hover:bg-white/10 text-ivory transition-colors cursor-pointer"
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-current text-gold" /> : <Play className="w-4 h-4 fill-current text-gold" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (videoRef.current) {
                          videoRef.current.muted = !isMuted;
                          setIsMuted(!isMuted);
                        }
                      }}
                      className="p-1.5 rounded-full hover:bg-white/10 text-ivory transition-colors cursor-pointer"
                      title={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4 text-gold" /> : <Volume2 className="w-4 h-4 text-gold" />}
                    </button>
                  </div>

                  <span className="font-mono text-[9px] text-ivory/50">
                    {activeVideoCard.numberLabel} / 05 // POISE STREAM
                  </span>
                </div>
              </div>

              {/* Details Pane - Right Side */}
              <div className="w-full md:w-[320px] p-6 md:p-8 flex flex-col justify-between bg-zinc-950 border-t md:border-t-0 md:border-l border-white/5">
                <div className="space-y-4">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-gold uppercase block">
                    {activeVideoCard.caption}
                  </span>
                  
                  <h3 className="font-serif text-2xl text-ivory leading-tight font-light italic">
                    "{activeVideoCard.details}"
                  </h3>

                  <p className="font-sans text-xs text-white/50 leading-relaxed font-light mt-2">
                    This immersive visual showcases Sheild's integrated safe walking protocols. Live feeds, verified atmospheres, and responsive map lookouts ensure women can navigate Paris with complete poise and free movement.
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center">
                      <Sparkles className="w-3.5 h-3.5 text-gold" />
                    </div>
                    <span className="font-sans text-[9px] tracking-[0.1em] text-gold uppercase">Poise Certified</span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveVideoCard(null);
                      onScrollToSection("join-sec");
                    }}
                    className="text-[10px] font-mono uppercase tracking-widest text-ivory hover:text-gold transition-colors underline underline-offset-4 cursor-pointer"
                  >
                    Get App
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

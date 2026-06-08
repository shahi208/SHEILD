/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shield, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  onScrollToSection: (sectionId: string) => void;
  onLoginClick: () => void;
}

export default function Navbar({ onScrollToSection, onLoginClick }: NavbarProps) {
  const { user, circleUser, logout } = useAuth();

  const navItems = [
    { label: "Features", id: "features-sec" },
    { label: "Community", id: "about-sec" },
    ...(user ? [
      { label: "Live Grid", id: "poise-grid" },
      { label: "Safety Hub ✦", id: "safety-hub" }
    ] : []),
    { label: "Safe Spaces", id: "about-sec" },
    { label: "Download", id: "join-sec" },
  ];

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 w-full z-40 bg-gradient-to-b from-noir via-noir/60 to-transparent px-6 py-6 md:px-12 flex items-center justify-between"
    >
      {/* Brand Logo & Wordmark */}
      <div 
        onClick={() => onScrollToSection("hero-sec")}
        className="flex items-center gap-2 cursor-pointer interactive-element group"
      >
        <Shield className="w-5 h-5 text-gold stroke-1 group-hover:rotate-12 transition-transform duration-500" />
        <span className="text-ivory font-display tracking-[0.25em] text-sm uppercase group-hover:text-gold transition-colors duration-300">
          SHEILD
        </span>
      </div>

      {/* Nav Items */}
      <nav className="hidden md:flex items-center gap-10">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => onScrollToSection(item.id)}
            className="relative font-sans text-[11px] tracking-[0.2em] uppercase text-ivory/70 hover:text-gold transition-colors duration-300 py-1 cursor-pointer interactive-element group"
          >
            {item.label}
            {/* Draw underline dynamically on hover */}
            <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gold transition-all duration-300 group-hover:w-full" />
          </button>
        ))}
      </nav>

      {/* Outlined Action Button / User Avatar */}
      <div className="flex items-center gap-4">
        {user && circleUser ? (
          <div className="flex items-center gap-3 bg-white/[0.03] border border-white/5 py-1 px-3 rounded-full">
            <img
              src={circleUser.photoURL}
              alt={circleUser.name}
              className="w-6 h-6 rounded-full border border-gold/40 object-cover"
              referrerPolicy="no-referrer"
            />
            <span className="text-[10px] uppercase tracking-wider text-ivory/80 font-medium hidden sm:inline">
              {circleUser.name.split(" ")[0]}
            </span>
            <button
              onClick={() => logout()}
              className="p-1 text-ivory/50 hover:text-rose hover:bg-rose/10 rounded-full transition-all cursor-pointer interactive-element"
              title="Sign Out from SHEILD"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onLoginClick}
            className="px-5 py-2 rounded-full border border-ivory/20 hover:border-gold text-[10px] tracking-[0.2em] uppercase text-ivory hover:text-gold transition-all duration-500 backdrop-blur-md cursor-pointer interactive-element hover:bg-gold/5"
          >
            Sign In
          </button>
        )}

        <button
          onClick={() => onScrollToSection("join-sec")}
          className="px-5 py-2 rounded-full bg-champagne text-noir hover:bg-gold text-[10px] tracking-[0.2em] uppercase font-semibold transition-all duration-500 cursor-pointer interactive-element font-sans"
        >
          Get App
        </button>
      </div>
    </motion.header>
  );
}

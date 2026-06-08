/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import CustomCursor from "./components/CustomCursor";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import AboutSection from "./components/AboutSection";
import FeaturesSection from "./components/FeaturesSection";
import JoinSection from "./components/JoinSection";
import Footer from "./components/Footer";
import LoginPage from "./components/LoginPage";
import PoiseBoard from "./components/PoiseBoard";
import SafetyHub from "./components/SafetyHub";

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [showLoginPage, setShowLoginPage] = useState(false);
  const [showSafetyHub, setShowSafetyHub] = useState(false);
  const [sharedWalkId, setSharedWalkId] = useState<string | null>(null);

  useEffect(() => {
    // Intercept shareable tracker links on entry
    const params = new URLSearchParams(window.location.search);
    const walk = params.get("walk");
    if (walk) {
      setSharedWalkId(walk);
      setShowSafetyHub(true);
    }
  }, []);

  useEffect(() => {
    // Initialize cinematic Lenis kinetic smooth scroll engine
    const lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Buttery ease-out exponential function
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.05,
    });

    lenisRef.current = lenis;

    // Coordinate the requestAnimationFrame scroll loops
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Safeguard memory bounds on component unmount
    return () => {
      lenis.destroy();
    };
  }, []);

  // Custom coordinated scrollTo to match the precise viewport duration
  const handleScrollToSection = (sectionId: string) => {
    if (sectionId === "safety-hub") {
      setShowSafetyHub(true);
      return;
    }
    if (lenisRef.current) {
      // Find coordinates of target id
      const targetElement = document.getElementById(sectionId);
      if (targetElement) {
        lenisRef.current.scrollTo(targetElement, {
          offset: -40, // Offset to account for stylish sticky navigation header padding
          duration: 1.6,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    } else {
      // Fallback scroll behavior in non-compatible conditions
      const targetElement = document.getElementById(sectionId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  if (showLoginPage) {
    return (
      <>
        <CustomCursor />
        <LoginPage onBackToHome={() => setShowLoginPage(false)} />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-noir text-ivory font-sans selection:bg-gold/30 selection:text-white antialiased">
      {/* 1. Custom Interactive Cursor */}
      <CustomCursor />

      {/* 2. Top Editorial Sticky Navbar */}
      <Navbar 
        onScrollToSection={handleScrollToSection} 
        onLoginClick={() => setShowLoginPage(true)}
      />

      {/* 3. Safety Hub Portal Overlay Panel */}
      {showSafetyHub && (
        <SafetyHub 
          onClose={() => {
            setShowSafetyHub(false);
            setSharedWalkId(null);
            // Clean up the URL search parameter without site reload
            const newUrl = window.location.origin + window.location.pathname;
            window.history.replaceState({}, document.title, newUrl);
          }}
          initialSharedWalkId={sharedWalkId}
        />
      )}

      {/* 3. Immersive Parallax Layered Hero Composition */}
      <Hero onScrollToSection={handleScrollToSection} />

      {/* 4. Section 01: Pure Black Interactive Scrapbook Timeline */}
      <AboutSection />

      {/* 5. Section 02: Bento Glassmorphism Grid Features */}
      <FeaturesSection />

      {/* 6. Section 03 (Enhanced): Real-time Parisian Companion Board synced to Firestore */}
      <div id="poise-grid" className="border-t border-b border-white/5 bg-noir px-6 md:px-12 lg:px-24 py-12">
        <PoiseBoard onTriggerLogin={() => setShowLoginPage(true)} />
      </div>

      {/* 7. Section 04: Sunset Cafe Background Integration & Download Form */}
      <JoinSection />

      {/* 8. Comprehensive Brand Footer */}
      <Footer onScrollToSection={handleScrollToSection} />
    </div>
  );
}

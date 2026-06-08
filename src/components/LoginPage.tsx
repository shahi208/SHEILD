/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { Shield, Sparkles, AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { BESPOKE_IMAGES } from "../data";

interface LoginPageProps {
  onBackToHome: () => void;
}

export default function LoginPage({ onBackToHome }: LoginPageProps) {
  const { login, circleUser, loading } = useAuth();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignIn = async () => {
    setIsAuthenticating(true);
    setErrorMessage(null);
    try {
      await login();
      // On success, the AuthProvider onAuthStateChanged hooks will update the user profile
      setTimeout(() => {
        onBackToHome();
      }, 1000);
    } catch (err: any) {
      console.error("Login attempt cancelled or blocked:", err);
      // Clean display of provider cancellation or networking errors
      let niceMsg = "An error occurred during authentication. Please check your credentials.";
      if (err?.code === "auth/popup-closed-by-user") {
        niceMsg = "Sign-In window closed. Please try again to access the SHEILD Parisian network.";
      } else if (err?.message) {
        niceMsg = err.message;
      }
      setErrorMessage(niceMsg);
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-noir text-ivory overflow-hidden font-sans">
      
      {/* Background Layer with Darkened Parisian Aesthetics */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src={BESPOKE_IMAGES.heroBg}
          alt="Night map texture"
          className="w-full h-full object-cover filter brightness-[0.25] contrast-[1.1] scale-105"
          referrerPolicy="no-referrer"
        />
        {/* Layered vignette depth */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-noir/70 to-noir" />
        <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/40 to-noir" />
      </div>

      {/* Floating subtle glowing gold accent spots */}
      <div className="absolute top-1/4 left-1/3 w-[30vw] h-[30vw] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[25vw] h-[25vw] rounded-full bg-rose/5 blur-[100px] pointer-events-none" />

      {/* Top Navbar actions on Login page */}
      <div className="absolute top-8 left-6 md:left-12 z-20">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 group text-ivory/60 hover:text-gold transition-colors duration-300 text-xs tracking-widest uppercase cursor-pointer interactive-element"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform duration-300" />
          <span>Exit Navigation</span>
        </button>
      </div>

      {/* Login Frame Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[460px] mx-4 bg-zinc-950/70 border border-white/10 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-2xl overflow-hidden"
      >
        <div className="absolute inset-px rounded-2xl border border-gold/10 pointer-events-none" />

        {/* Center alignment layout */}
        <div className="flex flex-col items-center text-center gap-8">
          
          {/* Glowing brand vector */}
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-gold/10 blur-xl scale-125" />
            <div className="w-16 h-16 rounded-full border border-gold/30 bg-zinc-950 flex items-center justify-center text-gold relative z-10">
              <Shield className="w-7 h-7 stroke-[1.25]" />
            </div>
          </div>

          {/* Heading editorial typography */}
          <div className="space-y-2">
            <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-gold font-medium">
              LA COUTURE DE LA SÉCURITÉ
            </span>
            <h2 className="font-display font-light text-3xl md:text-4xl text-ivory tracking-wide leading-tight">
              Enter the <span className="italic font-serif">Circle</span>
            </h2>
            <p className="font-sans text-xs text-ivory/50 leading-relaxed font-light max-w-xs mx-auto">
              Authenticate via Google to connect with active secure havens, request peer escorts, and walk with poise.
            </p>
          </div>

          {/* User Sign-In Action Block */}
          <div className="w-full space-y-4">
            
            <AnimatePresence mode="wait">
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-950/30 border border-red-500/20 text-red-100/90 p-4 rounded-lg text-xs leading-relaxed flex items-start gap-2 text-left"
                >
                  <AlertCircle className="w-4 h-4 text-rose shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {circleUser ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center p-4 bg-gold/5 border border-gold/20 rounded-xl space-y-2"
              >
                <img
                  src={circleUser.photoURL}
                  alt={circleUser.name}
                  className="w-12 h-12 rounded-full mx-auto border border-gold/40"
                  referrerPolicy="no-referrer"
                />
                <h4 className="text-sm font-semibold text-gold">Welcome inside, {circleUser.name}</h4>
                <p className="text-[10px] text-ivory/40">Secure credential synched successfully.</p>
              </motion.div>
            ) : (
              <button
                disabled={isAuthenticating || loading}
                onClick={handleSignIn}
                className="relative w-full py-4 rounded-full bg-champagne hover:bg-gold text-noir font-semibold font-sans text-xs tracking-[0.25em] uppercase transition-all duration-500 hover:shadow-lg flex items-center justify-center gap-3 cursor-pointer interactive-element disabled:opacity-80"
              >
                {isAuthenticating || loading ? (
                  <>
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                    <span>Synchronizing Token...</span>
                  </>
                ) : (
                  <>
                    {/* Minimalist modern inline colored Google logo simulation vector */}
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.91-4.53-5.22-4.53z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                    </svg>
                    <span>Sign In With Google</span>
                  </>
                )}
              </button>
            )}

            <p className="text-[9px] text-ivory/30 tracking-wider">
              Secure authentication processed directly by Google Firebase Auth.
            </p>
          </div>

          <div className="h-[1px] w-full bg-white/5" />

          {/* Quick Paris safe circle stats list */}
          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="p-3 bg-white/[0.02] border border-white/5 rounded-lg text-left">
              <span className="text-[10px] uppercase tracking-wider text-gold font-medium block">24/7 ESCORTS</span>
              <span className="text-[9px] text-ivory/40">Guarded pedestrian walk-alongs.</span>
            </div>
            <div className="p-3 bg-white/[0.02] border border-white/5 rounded-lg text-left">
              <span className="text-[10px] uppercase tracking-wider text-gold font-medium block">CERTIFIED HAVENS</span>
              <span className="text-[9px] text-ivory/40">Secure, welcoming neighborhoods.</span>
            </div>
          </div>

          {/* Footer trademark lines */}
          <div className="flex items-center gap-1.5 text-[10px] font-serif italic text-gold/60 mt-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dedicated to absolute tranquility.</span>
          </div>

        </div>

      </motion.div>
    </div>
  );
}

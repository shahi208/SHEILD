/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { collection, query, orderBy, getDocs, addDoc, doc, deleteDoc, onSnapshot, serverTimestamp, getDocFromServer } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { MapPin, Users, ShieldAlert, Sparkles, Send, Trash2, Clock, CheckCircle2, Lock, Navigation } from "lucide-react";

interface PoiseAlert {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string;
  location: string;
  type: "escort" | "status_alert" | "safe_haven";
  note: string;
  createdAt?: any;
}

interface PoiseBoardProps {
  onTriggerLogin: () => void;
}

export default function PoiseBoard({ onTriggerLogin }: PoiseBoardProps) {
  const { user, circleUser } = useAuth();
  
  const [alerts, setAlerts] = useState<PoiseAlert[]>([]);
  const [locationInput, setLocationInput] = useState("");
  const [selectedType, setSelectedType] = useState<"escort" | "status_alert" | "safe_haven">("escort");
  const [noteInput, setNoteInput] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pathForOnSnapshot = "alerts";

  // 1. Real-time synchronizer with database rules
  useEffect(() => {
    if (!user) {
      setAlerts([]);
      return;
    }

    // Call getFromServer initially to satisfy the critical database validation check
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, "test", "connection"));
      } catch (error) {
        if (error instanceof Error && error.message.includes("offline")) {
          console.warn("Client offline when verifying database boundaries.");
        }
      }
    };
    testConnection();

    const q = query(collection(db, pathForOnSnapshot), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loadedAlerts: PoiseAlert[] = [];
        snapshot.forEach((docRef) => {
          const data = docRef.data();
          loadedAlerts.push({
            id: docRef.id,
            authorId: data.authorId,
            authorName: data.authorName,
            authorPhotoURL: data.authorPhotoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200",
            location: data.location,
            type: data.type,
            note: data.note,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
          });
        });
        setAlerts(loadedAlerts.slice(0, 15)); // Limit display rows neatly to maintain rhythm
      },
      (error) => {
        // Conforms strictly with Requirement 3 (structured JSON context wrapper)
        handleFirestoreError(error, OperationType.LIST, pathForOnSnapshot);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // 2. Submit poise signal
  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !locationInput || !noteInput) return;
    if (!circleUser) {
      setErrorMsg("Profile sync incomplete. Please refresh or sign in again.");
      return;
    }

    setIsBroadcasting(true);
    setErrorMsg(null);

    // Filter fields to protect against ghost injection & guarantee strict rules keys validation (exactly 8 keys)
    const alertId = Math.random().toString(36).substring(2, 11);
    const alertPayload = {
      id: alertId,
      authorId: user.uid,
      authorName: circleUser.name,
      authorPhotoURL: circleUser.photoURL,
      location: locationInput.trim(),
      type: selectedType,
      note: noteInput.trim(),
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, "alerts"), alertPayload);
      setLocationInput("");
      setNoteInput("");
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 2500);
    } catch (error) {
      setErrorMsg("Permission denied or server rejected connection. Ensure Gmail details are verified.");
      handleFirestoreError(error, OperationType.CREATE, "alerts/" + alertId);
    } finally {
      setIsBroadcasting(false);
    }
  };

  // 3. Delete poise signal
  const handleDelete = async (alertId: string) => {
    try {
      await deleteDoc(doc(db, "alerts", alertId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, "alerts/" + alertId);
    }
  };

  // Helper text mapping
  const typeLabels = {
    escort: "Companionship Escort Request",
    status_alert: "Visual Poise Check-In",
    safe_haven: "Verified Safe Haven Status",
  };

  return (
    <div className="relative w-full py-16 px-1 md:px-4">
      <div className="max-w-6xl mx-auto bg-zinc-950/40 backdrop-blur-md border border-white/5 rounded-2xl overflow-hidden shadow-2xl p-6 md:p-10">
        
        {/* Floating background flare */}
        <div className="absolute top-0 right-1/4 w-32 h-32 bg-gold/5 blur-3xl rounded-full pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* ======================================= */}
          {/* LEFT SIDE: Submit Signal Panel (Verified ONLY) */}
          {/* ======================================= */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-gold font-semibold mb-1 block">
                POISE COMMUNICATIONS
              </span>
              <h3 className="font-serif text-2xl text-ivory font-light leading-snug">
                Broadcast a <span className="italic">Safety Indicator</span>
              </h3>
              <p className="font-sans text-xs text-ivory/50 leading-relaxed font-light mt-1">
                Post an ambient request for walkcompanionship, a location safety verification, or broadcast your safe transit status.
              </p>
            </div>

            {user ? (
              <form onSubmit={handleBroadcast} className="bg-white/[0.02] border border-white/5 rounded-xl p-5 md:p-6 space-y-5">
                
                {/* Error Banner */}
                {errorMsg && (
                  <div className="p-3 bg-red-950/20 border border-red-500/20 text-rose text-xs rounded-lg flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Location */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-ivory/60 font-medium">Paris Location / Venue</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gold/60" />
                    <input
                      type="text"
                      required
                      maxLength={120}
                      placeholder="E.g., Boulevard Saint-Germain, 6e"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      className="w-full bg-noir/40 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-xs text-ivory placeholder-ivory/20 focus:outline-none focus:border-gold/60 transition-colors"
                    />
                  </div>
                </div>

                {/* Signal Type Selection (Styled grid instead of lazy select) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-ivory/60 font-medium">Signal Mode</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { value: "escort", label: "Companion", icon: Users },
                      { value: "status_alert", label: "Transit", icon: Navigation },
                      { value: "safe_haven", label: "Haven", icon: Clock },
                    ] as const).map((mode) => {
                      const Icon = mode.icon;
                      return (
                        <button
                          type="button"
                          key={mode.value}
                          onClick={() => setSelectedType(mode.value)}
                          className={`p-2 border rounded-lg flex flex-col items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer interactive-element ${
                            selectedType === mode.value
                              ? "bg-gold/15 border-gold text-gold font-semibold"
                              : "bg-noir/20 border-white/5 text-ivory/55 hover:border-white/15"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span className="text-[9px] uppercase tracking-wider text-center">{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Safe Note message */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-ivory/60 font-medium font-sans">Signal Message</label>
                  <textarea
                    required
                    maxLength={450}
                    placeholder="E.g., Walking home solo from the restaurant. Looking for a community watch presence or standard companion walk-along."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    rows={3}
                    className="w-full bg-noir/40 border border-white/10 rounded-lg p-3 text-xs text-ivory placeholder-ivory/20 focus:outline-none focus:border-gold/60 transition-colors resize-none"
                  />
                </div>

                {/* Submit Action (Champagne Button) */}
                <button
                  type="submit"
                  disabled={isBroadcasting}
                  className="w-full py-3.5 rounded-full bg-champagne hover:bg-gold text-noir font-semibold font-sans text-[10px] tracking-widest uppercase transition-all duration-500 flex items-center justify-center gap-2 cursor-pointer interactive-element"
                >
                  <Send className="w-3 h-3 group-hover:translate-x-0.5" />
                  <span>{isBroadcasting ? "Transmitting..." : "Transmit Safety Beacon"}</span>
                </button>

                {/* Successfully Broadcast animation banner */}
                <AnimatePresence>
                  {successMsg && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-3 bg-gold/10 border border-gold/30 text-gold rounded-lg text-[11px] font-medium text-center flex items-center justify-center gap-1.5 animate-pulse"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Beacon Broadcasted to Paris Grid</span>
                    </motion.div>
                  )}
                </AnimatePresence>

              </form>
            ) : (
              /* Locked State if current guest */
              <div className="bg-white/[0.01] border border-white/5 rounded-xl p-8 text-center flex flex-col items-center justify-center gap-4 min-h-[300px]">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-ivory/40">
                  <Lock className="w-5 h-5 stroke-1" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-ivory/80">Circle Credentials Required</h4>
                  <p className="text-[11px] text-ivory/40 leading-relaxed font-light mt-1 max-w-[240px] mx-auto">
                    To prevent malicious noise or signal spam, broadcasting alerts requires quick Google identification.
                  </p>
                </div>
                <button
                  onClick={onTriggerLogin}
                  className="py-2.5 px-6 rounded-full bg-gold/20 hover:bg-gold text-gold hover:text-noir border border-gold/40 text-[10px] font-medium tracking-widest uppercase transition-all duration-500 cursor-pointer interactive-element"
                >
                  Enter the Circle
                </button>
              </div>
            )}
          </div>

          {/* ======================================= */}
          {/* RIGHT SIDE: Realtime Beacons Grid (List area) */}
          {/* ======================================= */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-gold font-semibold mb-1 block">
                  REAL-TIME POISE GRID
                </span>
                <h4 className="font-serif text-xl text-ivory font-light leading-snug">
                  Active Beacons <span className="text-xs font-sans text-ivory/30 tracking-wider">({alerts.length} active)</span>
                </h4>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-gold"></span>
                </span>
                <span className="text-[9px] tracking-widest uppercase text-ivory/50">Paris Grid Live</span>
              </div>
            </div>

            {!user ? (
              /* Locked Beacons View */
              <div className="relative border border-white/5 rounded-xl p-8 text-center bg-white/[0.01] flex flex-col items-center justify-center gap-4 min-h-[350px]">
                {/* Backdrop Glass Mask */}
                <div className="absolute inset-0 bg-zinc-950/50 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-6 gap-4 z-10">
                  <Lock className="w-8 h-8 text-gold/70 stroke-[1.25]" />
                  <div className="space-y-1">
                    <h5 className="font-serif italic text-base text-ivory">A Secure Atmosphere Starts Within</h5>
                    <p className="font-sans text-[11px] text-ivory/50 leading-relaxed max-w-sm">
                      Enter the safety watch to decrypt the live geographical alerts, companionship request vectors, and coordinates.
                    </p>
                  </div>
                  <button
                    onClick={onTriggerLogin}
                    className="py-3 px-8 rounded-full bg-champagne text-noir text-[10px] font-sans font-semibold tracking-widest uppercase hover:bg-gold transition-all duration-500 cursor-pointer interactive-element"
                  >
                    Reveal巴黎 Grid
                  </button>
                </div>
                
                {/* Faint Mock Content below mask to trigger aesthetic layers */}
                <div className="w-full opacity-10 space-y-3 pointer-events-none">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-16 w-full bg-white/10 rounded-lg" />
                  ))}
                </div>
              </div>
            ) : alerts.length === 0 ? (
              /* Empty Alert State */
              <div className="border border-white/5 rounded-xl p-12 text-center bg-white/[0.01] flex flex-col items-center justify-center gap-3">
                <Sparkles className="w-6 h-6 text-gold/40 stroke-[1.25]" />
                <h5 className="text-xs font-semibold text-ivory/70">The Grid is Peaceful</h5>
                <p className="text-[10px] text-ivory/40 max-w-xs leading-relaxed font-light">
                  No alerts currently broadcasted. All circle members are traveling with absolute tranquility in their steps.
                </p>
              </div>
            ) : (
              /* Beacons List mapping */
              <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2 custom-scroll">
                <AnimatePresence>
                  {alerts.map((alert) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.5 }}
                      className="group relative bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-gold/10 p-5 rounded-xl transition-all duration-300"
                    >
                      <div className="flex gap-4 items-start">
                        {/* Member Avatar */}
                        <img
                          src={alert.authorPhotoURL}
                          alt={alert.authorName}
                          className="w-10 h-10 rounded-full object-cover border border-gold/25 shadow-sm"
                          referrerPolicy="no-referrer"
                        />

                        {/* Content Area */}
                        <div className="flex-grow space-y-1">
                          
                          {/* Alert Author Row */}
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-semibold text-ivory/90 font-sans tracking-wide">
                              {alert.authorName}
                            </h5>
                            
                            {/* Alert Time or Delete button */}
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-ivory/40 flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3 text-gold/50" />
                                {alert.createdAt ? (
                                  new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                ) : (
                                  "Just now"
                                )}
                              </span>
                              
                              {/* Can only delete their own signals */}
                              {alert.authorId === user.uid && (
                                <button
                                  onClick={() => handleDelete(alert.id)}
                                  className="p-1 rounded-md text-ivory/30 hover:text-rose hover:bg-rose/10 transition-all duration-300 cursor-pointer interactive-element"
                                  title="Clear your beacon"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                          </div>

                          {/* Location tag badge */}
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <span className="px-2 py-0.5 rounded bg-gold/10 text-gold text-[9px] font-sans font-medium uppercase tracking-widest flex items-center gap-1">
                              <MapPin className="w-2.5 h-2.5" />
                              <span>{alert.location}</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-sans font-medium uppercase tracking-wider ${
                              alert.type === "escort" ? "bg-rose/10 text-rose" :
                              alert.type === "safe_haven" ? "bg-emerald-950/30 text-emerald-400" :
                              "bg-sky-950/30 text-sky-400"
                            }`}>
                              {typeLabels[alert.type]}
                            </span>
                          </div>

                          {/* Message Note body (Playfair font style for conversational poise body) */}
                          <p className="font-serif italic font-light text-xs text-ivory/70 leading-relaxed pt-2">
                            "{alert.note}"
                          </p>

                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

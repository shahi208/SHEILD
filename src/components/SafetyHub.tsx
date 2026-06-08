/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from "react";
import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  onSnapshot,
  serverTimestamp,
  deleteDoc
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { SafeWalk } from "../types";
import { 
  MapPin, 
  Compass, 
  Navigation, 
  Share2, 
  Copy, 
  Check, 
  X, 
  Clock, 
  Home, 
  User, 
  Edit3, 
  ChevronRight, 
  Trash2, 
  Heart, 
  AlertCircle 
} from "lucide-react";

// Get API Key in compliance with google-maps-platform guidelines
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (window as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY" && API_KEY !== "";

interface SafetyHubProps {
  onClose: () => void;
  initialSharedWalkId?: string | null;
}

export default function SafetyHub({ onClose, initialSharedWalkId = null }: SafetyHubProps) {
  const { user, circleUser, updateCircleProfile } = useAuth();
  
  // Tabs/views state
  const [activeTab, setActiveTab] = useState<"walk" | "profile" | "history">("walk");
  
  // Profile Form state
  const [locationName, setLocationName] = useState(circleUser?.locationName || "");
  const [homeAddress, setHomeAddress] = useState(circleUser?.homeAddress || "");
  const [bio, setBio] = useState(circleUser?.bio || "");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccessCode, setProfileSuccessCode] = useState(false);

  // Safe Walk Setup states
  const [startAddress, setStartAddress] = useState("");
  const [endAddress, setEndAddress] = useState("");
  const [sharedEmails, setSharedEmails] = useState("");
  const [isAcquiringCurrentLocation, setIsAcquiringCurrentLocation] = useState(false);
  
  // Map interactive coordinates
  const [origin, setOrigin] = useState<google.maps.LatLngLiteral | null>(null);
  const [destination, setDestination] = useState<google.maps.LatLngLiteral | null>(null);
  const [currentGPS, setCurrentGPS] = useState<google.maps.LatLngLiteral | null>(null);
  
  // Active tracking state
  const [activeWalk, setActiveWalk] = useState<SafeWalk | null>(null);
  const [sharingLink, setSharingLink] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);
  
  // "Companion watch" state (for viewing shared links)
  const [companionWalkId, setCompanionWalkId] = useState<string | null>(initialSharedWalkId);
  const [companionWalk, setCompanionWalk] = useState<SafeWalk | null>(null);
  
  // History collections
  const [walkHistory, setWalkHistory] = useState<SafeWalk[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Map reference & centering
  const [mapCenter, setMapCenter] = useState<google.maps.LatLngLiteral>({ lat: 48.8566, lng: 2.3522 }); // Default Paris
  const [mapZoom, setMapZoom] = useState(13);

  // Acquire initial GPS location once on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setCurrentGPS(loc);
          setMapCenter(loc);
          setMapZoom(14);
          
          // Set starting point defaults
          setStartAddress("My Live Location");
          setOrigin(loc);
        },
        (err) => console.log("Standard geolocation not allowed or unavailable:", err.message),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  // Fetch travel history when requested
  useEffect(() => {
    if (!user || activeTab !== "history") return;
    setIsLoadingHistory(true);
    const q = query(collection(db, "safewalks"), where("userId", "==", user.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: SafeWalk[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as SafeWalk);
      });
      // Sort in-memory safely to bypass composite index constraints
      list.sort((a, b) => {
        const tA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
        const tB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
        return tB - tA;
      });
      setWalkHistory(list);
      setIsLoadingHistory(false);
    }, (err) => {
      console.error("Failed to sync journey logs", err);
      setIsLoadingHistory(false);
    });

    return () => unsubscribe();
  }, [user, activeTab]);

  // Handle active geolocation tracking loop for the Traveler
  useEffect(() => {
    if (!activeWalk || !user) {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        setWatchId(null);
      }
      return;
    }

    if (navigator.geolocation) {
      const trackingId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const pos = { lat: latitude, lng: longitude };
          
          setCurrentGPS(pos);
          setMapCenter(pos);
          
          // Sync directly with our immutable-guard secure Firestore rule updates
          const walkRef = doc(db, "safewalks", activeWalk.id);
          updateDoc(walkRef, {
            currentLat: latitude,
            currentLng: longitude,
            updatedAt: serverTimestamp()
          }).catch(err => console.error("Error pushing Live GPS coordinates", err));
        },
        (error) => {
          console.error("WatchPosition GPS tracking interrupt:", error);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
      setWatchId(trackingId);
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [activeWalk, user]);

  // Handle companion live watch state (listening to someone else's walk in real-time)
  useEffect(() => {
    if (!companionWalkId) {
      setCompanionWalk(null);
      return;
    }

    const docRef = doc(db, "safewalks", companionWalkId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as SafeWalk;
        setCompanionWalk({ id: docSnap.id, ...data });
        
        // Centering companionship map
        setMapCenter({ lat: data.currentLat, lng: data.currentLng });
        setMapZoom(15);
      } else {
        setCompanionWalk(null);
        alert("This Safe Walk has either been completed, deleted, or expired.");
        setCompanionWalkId(null);
      }
    }, (err) => {
      console.error("Failed to sub to companion stream", err);
    });

    return () => unsubscribe();
  }, [companionWalkId]);

  // Save profile changes to Firebase
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSavingProfile(true);
    setProfileSuccessCode(false);

    try {
      await updateCircleProfile(locationName, homeAddress, bio);
      setProfileSuccessCode(true);
      setTimeout(() => setProfileSuccessCode(false), 3000);
    } catch (err) {
      console.error("Failed to edit SHEILD workspace profile", err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Setup current location coords for Start Walk
  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setIsAcquiringCurrentLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setOrigin(loc);
        setCurrentGPS(loc);
        setMapCenter(loc);
        setStartAddress("Active GPS Location (" + loc.lat.toFixed(4) + ", " + loc.lng.toFixed(4) + ")");
        setIsAcquiringCurrentLocation(false);
      },
      (err) => {
        alert("Access to device GPS is blocked or unavailable: " + err.message);
        setIsAcquiringCurrentLocation(false);
      }
    );
  };

  // Click on map helper to set Start and End coordinates dynamically
  const handleMapClick = (ev: any) => {
    if (activeWalk || companionWalkId) return; // Prevent adjustment during active session
    const clickedLat = ev.detail?.latLng?.lat;
    const clickedLng = ev.detail?.latLng?.lng;
    if (!clickedLat || !clickedLng) return;
    
    // Auto-toggle origin and destination pins
    if (!origin) {
      setOrigin({ lat: clickedLat, lng: clickedLng });
      setStartAddress(`Map Pin Start (${clickedLat.toFixed(4)}, ${clickedLng.toFixed(4)})`);
    } else if (!destination) {
      setDestination({ lat: clickedLat, lng: clickedLng });
      setEndAddress(`Map Pin End (${clickedLat.toFixed(4)}, ${clickedLng.toFixed(4)})`);
    } else {
      // Reset destination first
      setDestination({ lat: clickedLat, lng: clickedLng });
      setEndAddress(`Map Pin End (${clickedLat.toFixed(4)}, ${clickedLng.toFixed(4)})`);
    }
  };

  // Initiate safe walk link & register tracking document in Firestore
  const handleStartSafeWalk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !origin) {
      alert("Please ensure your start location (Origin Pin) is selected.");
      return;
    }

    // Fallback coordinates if destination is unset
    const targetDest = destination || { lat: origin.lat + 0.015, lng: origin.lng + 0.015 };
    const targetEndAddr = endAddress.trim() || "Safe Circle Perimeter";

    const walkId = "walk_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    const walkRef = doc(db, "safewalks", walkId);

    const payload: SafeWalk = {
      id: walkId,
      userId: user.uid,
      userName: circleUser?.name || user.displayName || "Safety Wanderer",
      userPhoto: circleUser?.photoURL || user.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop",
      startAddress: startAddress.trim() || "Active Location",
      endAddress: targetEndAddr,
      originLat: origin.lat,
      originLng: origin.lng,
      destLat: targetDest.lat,
      destLng: targetDest.lng,
      currentLat: origin.lat,
      currentLng: origin.lng,
      sharedWith: sharedEmails.trim() || "all_companions",
      status: "active",
      createdAt: new Date(), // rule checks server time, but offline sets mock
      updatedAt: new Date()
    };

    try {
      // SetDoc using real firestore server timestamps to pass rules validation perfectly
      await setDoc(walkRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setActiveWalk(payload);
      
      // Cooridinate sharing URL with walk identifier
      const shareUrl = window.location.origin + "?walk=" + walkId;
      setSharingLink(shareUrl);
    } catch (err) {
      console.error("Firestore walk registration failed", err);
      alert("Failed to declare walk registry. Ensure email verification rules are met.");
    }
  };

  // Copy sharing link to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(sharingLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Securely finalize/complete Safe Walk
  const handleEndSafeWalk = async (status: "completed" | "cancelled") => {
    if (!activeWalk) return;
    const walkRef = doc(db, "safewalks", activeWalk.id);
    try {
      // Perform final safe updates updating state status to completed
      await updateDoc(walkRef, {
        status,
        updatedAt: serverTimestamp()
      });
      
      // Clear geowatch
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        setWatchId(null);
      }
      
      setActiveWalk(null);
      setSharingLink("");
      setOrigin(null);
      setDestination(null);
      setStartAddress("My Live Location");
      setEndAddress("");
      alert(`Journey was recorded and synchronized as: ${status.toUpperCase()}`);
    } catch (err) {
      console.error("Failed to close-secure active walk session", err);
    }
  };

  // Remove history item
  const handleDeleteHistory = async (walkId: string) => {
    if (!confirm("Are you sure you want to delete this historical trek log?")) return;
    try {
      await deleteDoc(doc(db, "safewalks", walkId));
      setWalkHistory(prev => prev.filter(w => w.id !== walkId));
    } catch (err) {
      console.error("Removal failed:", err);
    }
  };

  // Close companion watching mode
  const handleExitCompanionMode = () => {
    setCompanionWalkId(null);
    setCompanionWalk(null);
    // Restore default center
    if (currentGPS) setMapCenter(currentGPS);
  };

  return (
    <div className="fixed inset-0 z-50 bg-noir/95 backdrop-blur-2xl flex flex-col md:flex-row antialiased">
      {/* LEFT SIDE PANEL — UI forms and dashboards */}
      <div className="w-full md:w-[480px] border-r border-white/5 flex flex-col h-1/2 md:h-full bg-noir/[0.98] select-none text-ivory overflow-y-auto">
        
        {/* Header Branding */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Compass className="w-6 h-6 text-gold animate-spin-slow" />
            <div>
              <h2 className="text-sm font-display tracking-[0.2em] uppercase text-ivory">SAFETY ATELIER</h2>
              <p className="text-[9px] text-ivory/50 uppercase tracking-widest font-mono">Live Secure Circles Net</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full border border-white/10 hover:border-gold/50 cursor-pointer text-ivory/60 hover:text-gold transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User avatar segment on display */}
        <div className="px-6 py-4 flex items-center gap-4 bg-white/[0.01] border-b border-white/5">
          <img 
            src={circleUser?.photoURL || user?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop"} 
            alt="Profile Avatar" 
            className="w-10 h-10 rounded-full border border-gold object-cover"
            referrerPolicy="no-referrer"
          />
          <div>
            <span className="text-[10px] tracking-widest uppercase font-mono text-gold font-medium">Verified Circle Member</span>
            <div className="text-sm tracking-wide text-ivory/90 font-medium">{circleUser?.name || user?.displayName}</div>
            <div className="text-[10px] text-white/40 tracking-wider font-sans">{user?.email}</div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="px-6 py-2 border-b border-white/5 grid grid-cols-3 gap-2 bg-noir">
          <button
            onClick={() => { setActiveTab("walk"); setCompanionWalkId(null); }}
            className={`py-2 text-[10px] tracking-[0.15em] uppercase font-mono rounded border transition-all ${
              activeTab === "walk" && !companionWalkId
                ? "bg-gold/10 border-gold/40 text-gold font-semibold"
                : "bg-transparent border-white/5 text-ivory/60 hover:text-white"
            }`}
          >
            Safe Walk Setup
          </button>
          
          <button
            onClick={() => setActiveTab("profile")}
            className={`py-2 text-[10px] tracking-[0.15em] uppercase font-mono rounded border transition-all ${
              activeTab === "profile"
                ? "bg-gold/10 border-gold/40 text-gold font-semibold"
                : "bg-transparent border-white/5 text-ivory/60 hover:text-white"
            }`}
          >
            Edit Profile
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`py-2 text-[10px] tracking-[0.15em] uppercase font-mono rounded border transition-all ${
              activeTab === "history"
                ? "bg-gold/10 border-gold/40 text-gold font-semibold"
                : "bg-transparent border-white/5 text-ivory/60 hover:text-white"
            }`}
          >
            Trek History
          </button>
        </div>

        {/* Content Tabs render */}
        <div className="flex-1 p-6">
          
          {/* COMPANION LIVE WATCH MODE OVERLAY TAB (if viewing shared link) */}
          {companionWalk && (
            <div className="p-5 border border-gold/30 bg-gold/[0.02] rounded-xl flex flex-col gap-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[9px] tracking-widest text-gold font-mono uppercase bg-gold/10 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full animate-ping" />
                  Live Companion Escort Mode
                </span>
                <button 
                  onClick={handleExitCompanionMode}
                  className="p-1 rounded bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
                  title="Close watch monitor"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3 py-2 border-b border-white/5">
                <img 
                  src={companionWalk.userPhoto} 
                  alt={companionWalk.userName} 
                  className="w-11 h-11 rounded-full object-cover border border-gold"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="text-xs font-display tracking-widest uppercase text-ivory">{companionWalk.userName}</h4>
                  <p className="text-[10px] text-white/50">Broadcasting live itinerary route...</p>
                </div>
              </div>

              <div className="space-y-3.5 font-sans text-xs">
                <div className="grid grid-cols-[16px_1fr] items-start gap-2 text-ivory/80">
                  <MapPin className="w-3.5 h-3.5 text-gold mt-0.5" />
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-mono text-white/40 block">Origin Location</span>
                    {companionWalk.startAddress}
                  </div>
                </div>

                <div className="grid grid-cols-[16px_1fr] items-start gap-2 text-ivory/80">
                  <Navigation className="w-3.5 h-3.5 text-gold mt-0.5" />
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-mono text-white/40 block">Target Destination</span>
                    {companionWalk.endAddress}
                  </div>
                </div>

                <div className="bg-white/[0.02] border border-white/5 p-3 rounded-lg flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono text-white/40">Journey Status:</span>
                  <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-emerald-400">
                    {companionWalk.status}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ACTIVE WALK CONTROL TAB */}
          {!companionWalkId && activeWalk && (
            <div className="p-5 border border-rose/30 bg-rose/[0.01] rounded-xl flex flex-col gap-4">
              <span className="flex items-center gap-2 text-[9px] tracking-widest text-rose font-mono uppercase bg-rose/10 px-2.5 py-1 rounded-full w-fit">
                <span className="w-1.5 h-1.5 bg-rose rounded-full animate-ping" />
                Active Tracker Broadcast Live
              </span>

              <div className="space-y-3 font-sans text-xs border-b border-white/5 pb-4">
                <div className="grid grid-cols-[16px_1fr] items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-rose mt-0.5" />
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-mono text-white/40 block">Departed From</span>
                    {activeWalk.startAddress}
                  </div>
                </div>

                <div className="grid grid-cols-[16px_1fr] items-start gap-2">
                  <Navigation className="w-3.5 h-3.5 text-rose mt-0.5" />
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-mono text-white/40 block">Heading To</span>
                    {activeWalk.endAddress}
                  </div>
                </div>
              </div>

              {/* Shareable Link Block */}
              <div className="space-y-2">
                <label className="text-[9px] uppercase tracking-widest font-mono text-white/40 block">Temporary Safe-Walk Link</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={sharingLink}
                    className="flex-1 bg-noir border border-white/10 px-3 py-1.5 rounded-lg text-[11px] font-mono text-white/70 select-all outline-none"
                  />
                  <button 
                    onClick={handleCopyLink} 
                    className="px-3 rounded-lg border border-gold text-gold hover:bg-gold/10 transition-colors cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[9px] text-white/30 tracking-wide">Command this link to trusted associates outside or inside the SHEILD application network.</p>
              </div>

              {/* Action Close buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleEndSafeWalk("completed")}
                  className="py-2 rounded-lg bg-champagne hover:bg-gold text-noir text-[10px] tracking-widest uppercase font-mono font-bold transition-all cursor-pointer"
                >
                  Safely Completed
                </button>
                
                <button
                  onClick={() => handleEndSafeWalk("cancelled")}
                  className="py-2 rounded-lg border border-white/20 hover:border-white/40 hover:bg-white/5 text-[10px] tracking-widest uppercase font-mono font-medium transition-all cursor-pointer"
                >
                  Cancel Tracking
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: FORM TO CONSTRUCT NEW SAFE WALK */}
          {!companionWalkId && !activeWalk && activeTab === "walk" && (
            <form onSubmit={handleStartSafeWalk} className="space-y-5 animate-fade-in">
              
              {/* Bespoke Interactive SOS Trigger Button */}
              <div className="flex flex-col items-center justify-center p-6 bg-white/[0.01] border border-white/5 rounded-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-rose/5 to-transparent pointer-events-none" />
                
                <button
                  type="button"
                  onClick={() => {
                    if (!origin && currentGPS) {
                      setOrigin(currentGPS);
                    }
                    const finalOrigin = origin || currentGPS || { lat: 48.8566, lng: 2.3522 };
                    
                    const walkId = "walk_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
                    const walkRef = doc(db, "safewalks", walkId);
                    const mockDest = { lat: finalOrigin.lat + 0.005, lng: finalOrigin.lng + 0.005 };

                    const payload: SafeWalk = {
                      id: walkId,
                      userId: user?.uid || "anonymous",
                      userName: circleUser?.name || user?.displayName || "Safety Wanderer",
                      userPhoto: circleUser?.photoURL || user?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop",
                      startAddress: "My Live Location (SOS Silent Signal)",
                      endAddress: "Emergency SOS Broadcast Circle",
                      originLat: finalOrigin.lat,
                      originLng: finalOrigin.lng,
                      destLat: mockDest.lat,
                      destLng: mockDest.lng,
                      currentLat: finalOrigin.lat,
                      currentLng: finalOrigin.lng,
                      sharedWith: "circle_guardians@sheild.net",
                      status: "active",
                      createdAt: new Date(),
                      updatedAt: new Date()
                    };

                    setDoc(walkRef, {
                      ...payload,
                      createdAt: serverTimestamp(),
                      updatedAt: serverTimestamp()
                    }).then(() => {
                      setActiveWalk(payload);
                      const shareUrl = window.location.origin + "?walk=" + walkId;
                      setSharingLink(shareUrl);
                    }).catch(err => {
                      console.error("SOS Trigger direct register failed", err);
                    });
                  }}
                  className="w-24 h-24 rounded-full bg-rose/10 border border-rose/30 flex items-center justify-center relative cursor-pointer hover:bg-rose/20 active:scale-95 transition-all duration-300 animate-calm-pulse"
                  title="Trigger Instant Silent SOS Broadcast"
                >
                  {/* Calming expanding ripples */}
                  <span className="absolute inset-x-0 inset-y-0 rounded-full bg-rose/15 animate-ping opacity-60 pointer-events-none" />
                  <span className="absolute -inset-1.5 rounded-full border border-rose/10 animate-pulse pointer-events-none" />
                  
                  <div className="w-16 h-16 rounded-full bg-rose border border-noir flex items-center justify-center text-noir shadow-lg shadow-rose/20 transition-transform">
                    <span className="text-xs font-display tracking-[0.15em] font-black uppercase text-center mt-0.5">SOS</span>
                  </div>
                </button>
                
                <div className="text-center mt-4 space-y-1 z-10">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose/10 border border-rose/30 text-[9px] font-mono uppercase tracking-widest text-rose font-bold">
                    Armed & Ready
                  </span>
                  <p className="text-[10px] text-white/50 max-w-[240px] leading-relaxed">
                    A subtle, calming pulse. Tap the trigger to instantly broadcast your live GPS trail to emergency circles.
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-xs font-display tracking-[0.2em] text-gold uppercase">Generate Safe Walk Trek</h3>
                <p className="text-[9.5px] text-white/50 tracking-wide uppercase font-sans">
                  Draw temporary maps. Contacts receive a real GPS link updated dynamically.
                </p>
              </div>

              <div className="space-y-3 font-sans">
                {/* Start Location Input */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-white/50 font-mono block">Departure / Waypoint Origin</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Saint-Germain boutique" 
                      value={startAddress}
                      onChange={(e) => setStartAddress(e.target.value)}
                      className="flex-1 bg-white/[0.02] border border-white/5 focus:border-gold/30 rounded-lg px-3 py-2 text-xs text-white placeholder-white/25 outline-none font-sans"
                    />
                    <button 
                      type="button"
                      onClick={handleLocateMe}
                      disabled={isAcquiringCurrentLocation}
                      className="px-3 rounded-lg border border-white/10 hover:border-gold/60 text-white/60 hover:text-gold transition-colors text-xs font-mono flex items-center gap-1 cursor-pointer"
                      title="Acquire current position coordinates"
                    >
                      <Navigation className={`w-3 h-3 ${isAcquiringCurrentLocation ? "animate-pulse" : ""}`} />
                      Loc
                    </button>
                  </div>
                </div>

                {/* Target Destination Input */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-white/50 font-mono block">Destined Target Address Map</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Chez Francis, Place de l'Alma" 
                    value={endAddress}
                    onChange={(e) => setEndAddress(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/5 focus:border-gold/30 rounded-lg px-3 py-2 text-xs text-white placeholder-white/25 outline-none font-sans"
                  />
                </div>

                {/* Shared Contacts Input */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-white/50 font-mono block">Shared Contact Circle Emails</label>
                  <input 
                    type="text" 
                    placeholder="e.g. sister@gmail.com, guardian@gmail.com" 
                    value={sharedEmails}
                    onChange={(e) => setSharedEmails(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/5 focus:border-gold/30 rounded-lg px-3 py-2 text-xs text-white placeholder-white/25 outline-none font-sans"
                  />
                </div>
              </div>

              {/* Map Interaction Assist */}
              <div className="bg-white/[0.01] border border-white/5 p-3 rounded-xl flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <div className="text-[9px] text-white/40 leading-relaxed font-sans">
                  <strong>PRO-TIP:</strong> You can click directly on the Google Map to dynamically drop **Origin** and **Destination** tracking markers!
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-champagne hover:bg-gold text-noir text-[11px] tracking-[0.2em] font-sans font-bold uppercase transition-all shadow-lg shadow-gold/5 cursor-pointer interactive-element"
              >
                Launch Tracker & Get Link
              </button>
            </form>
          )}

          {/* TAB 2: EDIT PROFILE */}
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="space-y-5 animate-fade-in font-sans">
              <div className="space-y-1">
                <h3 className="text-xs font-display tracking-[0.2em] text-gold uppercase">Safety Member Profile</h3>
                <p className="text-[9.5px] text-white/50 tracking-wide uppercase font-sans">
                  Extend your security bio, home perimeters, and neighborhoods.
                </p>
              </div>

              <div className="space-y-4">
                {/* locationName neighborhood */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-white/50 font-mono block">Neighborhood / District</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Marais, Paris 4e" 
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/5 focus:border-gold/30 rounded-lg px-3 py-2 text-xs text-white placeholder-white/25 outline-none"
                  />
                </div>

                {/* homeAddress street address */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-white/50 font-mono block">Full Address Details</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 15 Rue de Birague, 75004 Paris" 
                    value={homeAddress}
                    onChange={(e) => setHomeAddress(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/5 focus:border-gold/30 rounded-lg px-3 py-2 text-xs text-white placeholder-white/25 outline-none"
                  />
                </div>

                {/* bio detailed */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-white/50 font-mono block">Detailed Information / Safety Notes</label>
                  <textarea 
                    rows={4}
                    placeholder="Write a brief security bio or instructions. e.g. 'Commute home daily through Saint-Michel d'Anjou near dusk.'" 
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/5 focus:border-gold/30 rounded-lg px-3 py-2 text-xs text-white placeholder-white/25 outline-none resize-none"
                  />
                </div>
              </div>

              {profileSuccessCode && (
                <div className="p-3 border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-[10px] tracking-wide rounded-lg flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  Your safety profile was updated in active Firestore records!
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full py-2.5 rounded-lg bg-white/5 border border-white/10 hover:border-gold/40 hover:bg-gold/5 text-white hover:text-gold text-[10px] tracking-[0.2em] font-sans uppercase transition-all cursor-pointer"
              >
                {isSavingProfile ? "Synchronizing..." : "Save Workspace Profile"}
              </button>
            </form>
          )}

          {/* TAB 3: TREK HISTORY */}
          {activeTab === "history" && (
            <div className="space-y-5 animate-fade-in font-sans">
              <div className="space-y-1">
                <h3 className="text-xs font-display tracking-[0.2em] text-gold uppercase">Historic Safety Treks</h3>
                <p className="text-[9.5px] text-white/50 tracking-wide uppercase font-sans">
                  Review your saved tracking records, closed walks, and coordinates logs.
                </p>
              </div>

              {isLoadingHistory ? (
                <div className="text-center py-8 text-xs text-white/40">Loading trek registries...</div>
              ) : walkHistory.length === 0 ? (
                <div className="text-center py-8 font-mono text-[10px] text-white/30 border border-white/5 border-dashed rounded-xl">
                  No previous Safe Walks on file.
                </div>
              ) : (
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {walkHistory.map((walk) => {
                    const formattedDate = walk.createdAt?.toDate 
                      ? walk.createdAt.toDate().toLocaleDateString(undefined, { month: "short", day: "numeric" }) 
                      : "Recently";
                    const formattedTime = walk.createdAt?.toDate
                      ? walk.createdAt.toDate().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
                      : "";

                    return (
                      <div 
                        key={walk.id} 
                        className="p-3 border border-white/5 bg-white/[0.01] rounded-lg hover:border-white/10 transition-colors space-y-2 relative group"
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-mono tracking-widest uppercase px-2 py-0.5 rounded ${
                            walk.status === "completed" 
                              ? "bg-emerald-500/10 text-emerald-400" 
                              : walk.status === "cancelled"
                              ? "bg-rose-500/10 text-rose-400"
                              : "bg-gold/10 text-gold"
                          }`}>
                            {walk.status}
                          </span>
                          <span className="text-[9px] text-white/40 font-mono">
                            {formattedDate} {formattedTime}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-1.5 text-white/80">
                            <MapPin className="w-3 h-3 text-gold/60 shrink-0" />
                            <span className="truncate">{walk.startAddress}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-white/80">
                            <ChevronRight className="w-3 h-3 text-gold/30 shrink-0" />
                            <span className="truncate">{walk.endAddress}</span>
                          </div>
                        </div>

                        {/* Options to review or remove */}
                        <div className="flex items-center justify-between pt-2 border-t border-white/5">
                          <button
                            onClick={() => {
                              // Let them click on map to recall coordinates
                              setOrigin({ lat: walk.originLat, lng: walk.originLng });
                              setDestination({ lat: walk.destLat, lng: walk.destLng });
                              setMapCenter({ lat: walk.originLat, lng: walk.originLng });
                              setMapZoom(14);
                              setStartAddress(walk.startAddress);
                              setEndAddress(walk.endAddress);
                              setActiveTab("walk");
                            }}
                            className="text-[9px] text-gold hover:underline uppercase font-mono cursor-pointer"
                          >
                            Plot on Map
                          </button>
                          
                          <button
                            onClick={() => handleDeleteHistory(walk.id)}
                            className="opacity-0 group-hover:opacity-100 text-rose/60 hover:text-rose p-1 transition-opacity cursor-pointer"
                            title="Delete historic log entry"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* RIGHT VIEW — Full-screen interactive World Maps */}
      <div className="flex-1 relative h-1/2 md:h-full bg-noir-clean">
        
        {/* Splash Info overlay map */}
        <div className="absolute top-4 left-4 z-10 bg-noir/90 border border-white/10 p-3.5 rounded-xl shadow-xl backdrop-blur-md max-w-sm font-sans select-all">
          <h3 className="text-xs font-display tracking-widest text-gold uppercase mb-1">Live Global Security Grid</h3>
          <p className="text-[10px] text-ivory/70 leading-relaxed">
            {companionWalkId 
              ? `Watching traveler ${companionWalk?.userName || "Companion"}. Tracking live satellite channels.` 
              : `Click and drop pins across Paris or any global capital. Start Geolocation and share details.`}
          </p>
        </div>

        {/* Map implementation complying with google-maps-platform guidelines */}
        {!hasValidKey ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-noir px-6 text-center select-none">
            <div className="max-w-md p-6 border border-white/10 bg-white/[0.01] rounded-2xl space-y-4">
              <Compass className="w-10 h-10 text-gold mx-auto animate-spin-slow" />
              <h2 className="text-sm font-display tracking-[0.25em] text-ivory uppercase">Google Maps API Key Required</h2>
              
              <div className="text-[10.5px] leading-relaxed text-ivory/70 text-left space-y-3 font-sans">
                <p>
                  <strong>Step 1:</strong> Acquire a secure Google Maps key from the 
                  <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-gold underline mx-1 hover:text-white transition-colors">
                    Google Cloud Console
                  </a>.
                </p>
                <p>
                  <strong>Step 2:</strong> Paste your safe endpoint coordinates variable in AI Studio:
                </p>
                <ol className="list-decimal pl-4 space-y-1 font-mono text-[9.5px]">
                  <li>Open <strong>Settings</strong> (⚙️ gear icon, top-right corner)</li>
                  <li>Select <strong>Secrets</strong> panel</li>
                  <li>Type name: <code className="bg-white/10 px-1 py-0.5 rounded select-all text-white">GOOGLE_MAPS_PLATFORM_KEY</code></li>
                  <li>Paste your secure API Key as the secret value</li>
                </ol>
                <p className="text-white/40 italic">The SHEILD system is hot-reloaded automatically once saved - browser tab reload is unnecessary.</p>
              </div>
            </div>
          </div>
        ) : (
          <APIProvider apiKey={API_KEY} version="weekly">
            <Map
              center={mapCenter}
              zoom={mapZoom}
              mapId="SHEILD_CINEMATIC_MAP"
              onClick={handleMapClick}
              cameraControl={true}
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={false}
              internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
              style={{ width: "100%", height: "100%" }}
            >
              {/* Departure Point Marker */}
              {origin && (
                <AdvancedMarker position={origin} title="Journey Origin Location">
                  <div className="relative flex flex-col items-center w-8 h-8 select-none font-sans">
                    <div className="w-8 h-8 rounded-full bg-gold flex items-center justify-center shadow-lg border border-noir">
                      <MapPin className="w-4 h-4 text-noir" />
                    </div>
                    <div className="bg-noir/90 text-ivory border border-gold/40 text-[8px] font-mono px-1.5 py-0.5 rounded mt-1 absolute whitespace-nowrap -bottom-6">
                      START
                    </div>
                  </div>
                </AdvancedMarker>
              )}

              {/* Destination Target Marker */}
              {destination && (
                <AdvancedMarker position={destination} title="Destination Target Circle">
                  <div className="relative flex flex-col items-center w-8 h-8 select-none font-sans">
                    <div className="w-8 h-8 rounded-full bg-noir flex items-center justify-center shadow-lg border-2 border-gold animate-pulse">
                      <Navigation className="w-4 h-4 text-gold" />
                    </div>
                    <div className="bg-noir/90 text-gold border border-gold/40 text-[8px] font-mono px-1.5 py-0.5 rounded mt-1 absolute whitespace-nowrap -bottom-6">
                      DESTINATION
                    </div>
                  </div>
                </AdvancedMarker>
              )}

              {/* Dynamic Live Geolocation Tracker Marker */}
              {companionWalk ? (
                <AdvancedMarker 
                  position={{ lat: companionWalk.currentLat, lng: companionWalk.currentLng }} 
                  title={`${companionWalk.userName} (Active Progress Location)`}
                >
                  <div className="relative flex flex-col items-center select-none font-sans">
                    <div className="w-12 h-12 rounded-full border-2 border-gold flex items-center justify-center bg-noir/90 shadow-2xl relative">
                      <img 
                        src={companionWalk.userPhoto} 
                        alt={companionWalk.userName} 
                        className="w-10 h-10 rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gold border border-noir rounded-full flex items-center justify-center animate-ping" />
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gold border border-noir rounded-full flex items-center justify-center" />
                    </div>
                    <div className="bg-noir/95 text-gold border border-gold text-[8px] tracking-widest font-mono font-bold px-2 py-0.5 rounded mt-2 uppercase whitespace-nowrap">
                      {companionWalk.userName} Live
                    </div>
                  </div>
                </AdvancedMarker>
              ) : (
                currentGPS && (
                  <AdvancedMarker position={currentGPS} title="My Current Live Location">
                    <div className="relative flex flex-col items-center w-7 h-7 select-none">
                      <span className="w-7 h-7 bg-gold/30 rounded-full absolute animate-ping duration-1000" />
                      <div className="w-4 h-4 rounded-full bg-gold border-2 border-noir relative z-10 shadow-lg" />
                    </div>
                  </AdvancedMarker>
                )
              )}
            </Map>
          </APIProvider>
        )}
      </div>
    </div>
  );
}

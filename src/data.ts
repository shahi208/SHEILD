/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PolaroidCard, TimelineStep, FeatureCard } from "./types";

// Bespoke images compiled from the generator output
export const BESPOKE_IMAGES = {
  heroBg: "/src/assets/images/sheild_hero_bg_1780902869188.png",
  safeCafe: "/src/assets/images/sheild_safe_cafe_1780902901219.png",
  sosGesture: "/src/assets/images/sheild_sos_gesture_1780902921071.png"
};

export const POLAROID_CARDS: PolaroidCard[] = [
  {
    id: "poly-1",
    numberLabel: "01",
    imageUrl: BESPOKE_IMAGES.sosGesture,
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-holding-a-smartphone-displaying-a-map-41711-large.mp4",
    caption: "5 protective features",
    details: "Activated instantly with a gentle pressure on your screen."
  },
  {
    id: "poly-2",
    numberLabel: "02",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-walking-alone-at-night-in-the-city-40003-large.mp4",
    caption: "24/7 community watch",
    details: "Verified, real-time lookouts coordinates by certified ateliers."
  },
  {
    id: "poly-3",
    numberLabel: "03",
    imageUrl: BESPOKE_IMAGES.safeCafe,
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-paris-street-with-the-eiffel-tower-in-background-4416-large.mp4",
    caption: "verified safe spaces",
    details: "A curated tapestry of hospitable shops, bistros & salons."
  },
  {
    id: "poly-4",
    numberLabel: "04",
    imageUrl: "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-walking-down-a-street-in-paris-4417-large.mp4",
    caption: "instant SOS circle",
    details: "Discreet signals sent straight to those who cherish you."
  },
  {
    id: "poly-5",
    numberLabel: "05",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-people-walking-on-a-wet-street-at-night-42173-large.mp4",
    caption: "you are never alone",
    details: "A silent shadow, a shared path, a steady presence at dusk."
  }
];

export const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 1,
    title: "Set Your Circle",
    stepNumber: "Step 1",
    description: "Designate your internal sanctuary. Add trusted confidantes or family members to receive instant, silent coordinates. They watch over your journeys, step by step, without invasive monitoring.",
    highlightWords: ["trusted", "sanctuary", "confidantes"],
    photos: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=500", // Elegant woman taking portrait
      "https://images.unsplash.com/photo-1543807535-eceef0bc6599?auto=format&fit=crop&q=80&w=500"  // Confident women chatting
    ]
  },
  {
    id: 2,
    title: "Explore Safe Spaces",
    stepNumber: "Step 2",
    description: "Access a certified network of beautiful, warm locations — from local tea rooms and historic hotel lobbies to modern ateliers. Each carries our verified gold shield on their door, with hospitality partners trained to provide a peaceful haven.",
    highlightWords: ["certified", "haven", "hospitality"],
    photos: [
      BESPOKE_IMAGES.safeCafe, // Our beautiful generated safe space
      "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=500" // Cozy Parisian storefront
    ]
  },
  {
    id: 3,
    title: "Walk With Confidence",
    stepNumber: "Step 3",
    description: "Step out into the twilight with poised assurance. Enable the continuous virtual companion or check-in timers that prompt automated security alerts should delay arise, returning complete autonomy to your strides.",
    highlightWords: ["poised", "companion", "autonomy"],
    photos: [
      "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&q=80&w=500", // Woman walking confidently smiling
      "https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?auto=format&fit=crop&q=80&w=500"  // Evening lanterns
    ]
  }
];

export const FEATURE_CARDS: FeatureCard[] = [
  {
    id: "feat-sos",
    title: "Instant SOS",
    description: "One-tap emergency signaling that bypasses complex lock screens to alert your inner circle alongside responsive community lookouts with precision live maps.",
    stat: "1.4s Response",
    iconName: "ShieldAlert"
  },
  {
    id: "feat-map",
    title: "Safe Map",
    description: "A gorgeous, dark-graded interactive map displaying designated partner locations where staff are vetted, ready to shelter, and coordinate help instantly.",
    stat: "2,400+ Havens",
    iconName: "MapPin"
  },
  {
    id: "feat-timer",
    title: "Check-In Timer",
    description: "A sophisticated transit guard. Simply dial your estimated journey time. If unacknowledged, coordinates emit gracefully to your protective shield.",
    stat: "Hands-Free",
    iconName: "Hourglass"
  },
  {
    id: "feat-watch",
    title: "Community Watch",
    description: "An elegant, completely moderated safe forum for sharing street-level warnings, booking peer walk-alongs, and securing localized advisory notes.",
    stat: "24k Members",
    iconName: "Users"
  }
];

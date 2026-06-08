/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PolaroidCard {
  id: string;
  numberLabel: string;
  videoUrl: string; // Or high-quality visual placeholder
  imageUrl: string;
  caption: string;
  details: string;
}

export interface TimelineStep {
  id: number;
  title: string;
  stepNumber: string;
  description: string;
  highlightWords: string[];
  photos: string[]; // Two offset images
}

export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  stat: string;
  iconName: string; // Dynamic Lucide icon key
}

export interface CircleUser {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  role: "member";
  createdAt?: any;
  updatedAt?: any;
  homeAddress?: string;
  locationName?: string;
  bio?: string;
}

export interface SafeWalk {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  startAddress: string;
  endAddress: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  currentLat: number;
  currentLng: number;
  sharedWith?: string;
  status: "active" | "completed" | "cancelled";
  createdAt?: any;
  updatedAt?: any;
}


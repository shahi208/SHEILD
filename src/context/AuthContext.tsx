/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from "react";
import { User as FirebaseUser, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, signInWithGoogle, logOutFromSheild, handleFirestoreError, OperationType } from "../firebase";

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

interface AuthContextType {
  user: FirebaseUser | null;
  circleUser: CircleUser | null;
  loading: boolean;
  login: () => Promise<FirebaseUser>;
  logout: () => Promise<void>;
  updateCircleProfile: (locationName: string, homeAddress: string, bio: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [circleUser, setCircleUser] = useState<CircleUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Auto-sync or create user profile on login
  const syncUserProfile = async (firebaseUser: FirebaseUser) => {
    const userRef = doc(db, "users", firebaseUser.uid);
    try {
      const docSnap = await getDoc(userRef);
      const defaultPhoto = "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop";
      
      if (!docSnap.exists()) {
        // Prepare exact 7-key payload to comply with create rules
        const newProfile = {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || "Circle Companion",
          email: firebaseUser.email || "",
          photoURL: firebaseUser.photoURL || defaultPhoto,
          role: "member" as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setCircleUser({
          ...newProfile,
          createdAt: new Date(),
          updatedAt: new Date(),
          homeAddress: "",
          locationName: "",
          bio: ""
        });
      } else {
        const existingData = docSnap.data();
        // Update profile in compliance with updates rules (only affect name, photoURL, updatedAt)
        const updatedName = firebaseUser.displayName || existingData.name;
        const updatedPhoto = firebaseUser.photoURL || existingData.photoURL;
        
        await updateDoc(userRef, {
          name: updatedName,
          photoURL: updatedPhoto,
          updatedAt: serverTimestamp(),
        });
        
        setCircleUser({
          uid: existingData.uid,
          name: updatedName,
          email: existingData.email,
          photoURL: updatedPhoto,
          role: existingData.role,
          homeAddress: existingData.homeAddress || "",
          locationName: existingData.locationName || "",
          bio: existingData.bio || "",
          createdAt: existingData.createdAt?.toDate ? existingData.createdAt.toDate() : existingData.createdAt,
          updatedAt: new Date(),
        });
      }
    } catch (err) {
      console.error("Failed to sync profile on active session", err);
      // Suppress or handle locally for seamless guest-state resilience
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await syncUserProfile(currentUser);
      } else {
        setCircleUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    setLoading(true);
    try {
      const u = await signInWithGoogle();
      await syncUserProfile(u);
      return u;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    setLoading(true);
    await logOutFromSheild();
    setUser(null);
    setCircleUser(null);
    setLoading(false);
  };

  const updateCircleProfile = async (locationName: string, homeAddress: string, bio: string) => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    try {
      await updateDoc(userRef, {
        locationName: locationName.trim(),
        homeAddress: homeAddress.trim(),
        bio: bio.trim(),
        updatedAt: serverTimestamp()
      });
      
      setCircleUser(prev => prev ? {
        ...prev,
        locationName: locationName.trim(),
        homeAddress: homeAddress.trim(),
        bio: bio.trim(),
        updatedAt: new Date()
      } : null);
    } catch (error) {
      console.error("Failed to update user profile in Firestore:", error);
      handleFirestoreError(error, OperationType.UPDATE, "users/" + user.uid);
    }
  };

  return (
    <AuthContext.Provider value={{ user, circleUser, loading, login, logout, updateCircleProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

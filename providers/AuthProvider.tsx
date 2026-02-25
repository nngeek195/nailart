"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

type AppUser = {
    uid: string;
    email: string;
    username: string;
    role: "user" | "editor" | "admin";
    credits: number;
    geminiConnected?: boolean;
};

type AuthContextType = {
    firebaseUser: User | null;
    appUser: AppUser | null;
    loading: boolean;
};

const AuthContext = createContext<AuthContextType>({
    firebaseUser: null,
    appUser: null,
    loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
    const [appUser, setAppUser] = useState<AppUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setFirebaseUser(user);

            if (user) {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setAppUser({
                        uid: user.uid,
                        ...docSnap.data(),
                    } as AppUser);
                    appUser?.geminiConnected && setAppUser((prev) => prev ? { ...prev, geminiConnected: true } : null);
                }
            } else {
                setAppUser(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ firebaseUser, appUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
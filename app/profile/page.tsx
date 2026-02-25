"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ConnectGeminiModal from "@/components/ConnectGeminiModal";
import { Dialog, DialogContent } from "@/components/ui/dialog";


type GeneratedImage = {
    id: string;
    generatedImageUrl: string;
};

export default function ProfilePage() {

    const { appUser } = useAuth();
    const [images, setImages] = useState<GeneratedImage[]>([]);
    const [showConnectGemini, setShowConnectGemini] = useState(false);

    useEffect(() => {
        if (!appUser) return;

        const fetchImages = async () => {

            const q = query(
                collection(db, "generatedImages"),
                where("userId", "==", appUser.uid)
            );

            const snapshot = await getDocs(q);

            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<GeneratedImage, "id">),
            }));

            setImages(data);

        };
        {
            appUser?.geminiConnected ? (
                <span className="text-green-600">AI Connected ✓</span>
            ) : (
                <span className="text-red-500">AI Not Connected</span>
            )
        }

        fetchImages();
    }, [appUser]);

    if (!appUser) return <div className="p-10">Login required</div>;

    return (
        <div className="p-10">

            {/* PROFILE HEADER */}
            <div className="flex items-center gap-6 mb-10">

                <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-2xl">
                    {appUser.username.charAt(0)}
                </div>

                <div>
                    <h1 className="text-2xl font-bold">
                        {appUser.username}
                    </h1>

                    <p className="text-gray-500">
                        {images.length} designs generated
                    </p>
                </div>

            </div>
            <button
                onClick={() => setShowConnectGemini(true)}
                className="bg-gray-100 text-black px-6 py-3 rounded-xl hover:bg-gray-200 transition"
            >
                Reconnect AI
            </button>

            {/* IMAGE GRID */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

                {images.map((img) => (
                    <img
                        key={img.id}
                        src={img.generatedImageUrl}
                        className="rounded-lg cursor-pointer hover:scale-105 transition"
                    />
                ))}

            </div>
            {showConnectGemini && (
                <Dialog open onOpenChange={() => setShowConnectGemini(false)}>
                    <DialogContent className="max-w-md">
                        <ConnectGeminiModal
                            onConnected={() => {
                                setShowConnectGemini(false);
                            }}
                        />
                    </DialogContent>
                </Dialog>
            )}

        </div>


    );
}
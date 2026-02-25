"use client";

import { useState, useEffect } from "react";
import { storage, db } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, onSnapshot } from "firebase/firestore";
import { useAuth } from "@/providers/AuthProvider";
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog";
import ConnectGeminiModal from "@/components/ConnectGeminiModal";
import { DialogTitle } from "@/components/ui/dialog";

type Props = {
    title: string;
    image: string;
    tags: string[];
    children: React.ReactNode;
};

export default function TemplateModal({
    title,
    image,
    tags,
    children,
}: Props) {

    const { appUser } = useAuth();

    const [showConnectGemini, setShowConnectGemini] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const [loading, setLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);

    const [sliderPosition, setSliderPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);

    // cleanup preview
    useEffect(() => {
        return () => {
            if (previewImage) URL.revokeObjectURL(previewImage);
        };
    }, [previewImage]);

    const handleGenerateClick = () => {

        if (!appUser?.geminiConnected) {
            setShowConnectGemini(true);
            return;
        }

        setShowUpload(true);
    };

    const handleUpload = async () => {

        if (!file || !appUser) return;

        setLoading(true);

        try {

            // upload image
            const storageRef = ref(
                storage,
                `uploads/${appUser.uid}/${Date.now()}-${file.name}`
            );

            await uploadBytes(storageRef, file);

            const fileURL = await getDownloadURL(storageRef);

            // create async generation job
            const generateRes = await fetch("/api/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    uid: appUser.uid,
                    templateImage: image,
                    userImage: fileURL,
                }),
            });

            const generateData = await generateRes.json();

            if (!generateRes.ok) {

                if (generateData.error === "INVALID_GEMINI_KEY") {
                    alert("Your AI connection expired. Please reconnect.");
                    setShowConnectGemini(true);
                    setLoading(false);
                    return;
                }

                if (generateData.error === "NO_CREDITS") {
                    alert("No credits remaining.");
                    setLoading(false);
                    return;
                }

                alert("Something went wrong.");
                setLoading(false);
                return;
            }

            const jobId = generateData.jobId;

            // simulate background processing (temporary)
            await fetch("/api/process-job", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ jobId }),
            });

            // listen for completion
            onSnapshot(doc(db, "generatedImages", jobId), (snap) => {

                const jobData = snap.data();

                if (jobData?.status === "completed") {
                    setGeneratedImage(jobData.generatedImageUrl);
                    setLoading(false);
                }

            });

        } catch (err) {
            console.error(err);
            setLoading(false);
        }

    };

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent className="max-w-6xl p-10">
                <DialogTitle className="sr-only">
                    Nail Design Generator
                </DialogTitle>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* LEFT */}
                    <div className="relative bg-gray-50 rounded-2xl p-4 flex items-center justify-center">
                        <img
                            src={generatedImage || image}
                            className="rounded-xl max-h-[500px] object-contain"
                        />

                        {loading && (
                            <div className="absolute inset-0 bg-white/40 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin" />
                                    <p className="text-sm font-medium text-gray-700">
                                        Generating design...
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* RIGHT */}
                    <div className="space-y-6">

                        <h2 className="text-2xl font-bold">{title}</h2>

                        {!showUpload && (
                            <button
                                onClick={handleGenerateClick}
                                className="bg-black text-white px-6 py-3 rounded-xl hover:opacity-90 transition"
                            >
                                Generate
                            </button>
                        )}

                        {showUpload && (
                            <>
                                <input
                                    type="file"
                                    onChange={(e) => {
                                        const selected = e.target.files?.[0] || null;
                                        setFile(selected);

                                        if (selected) {
                                            setPreviewImage(URL.createObjectURL(selected));
                                        }
                                    }}
                                />

                                <button
                                    disabled={loading}
                                    onClick={handleUpload}
                                    className="bg-black text-white px-6 py-3 rounded-xl hover:opacity-90 transition"
                                >
                                    Upload & Generate
                                </button>
                            </>
                        )}

                    </div>

                </div>

            </DialogContent>

            {showConnectGemini && (
                <Dialog open>
                    <DialogContent>
                        <ConnectGeminiModal
                            onConnected={() => {
                                setShowConnectGemini(false);
                                setShowUpload(true);
                            }}
                        />
                    </DialogContent>
                </Dialog>
            )}

        </Dialog>
    );
}
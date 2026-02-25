"use client";

import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { storage, db } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function CreateTemplatePage() {
    const { appUser } = useAuth();
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [displayImage, setDisplayImage] = useState<File | null>(null);
    const [focusImage, setFocusImage] = useState<File | null>(null);
    const [tags, setTags] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!appUser || !displayImage || !focusImage) return;

        setLoading(true);

        try {
            // Upload display image
            const displayRef = ref(
                storage,
                `templates/display/${Date.now()}-${displayImage.name}`
            );
            await uploadBytes(displayRef, displayImage);
            const displayURL = await getDownloadURL(displayRef);

            // Upload focus image
            const focusRef = ref(
                storage,
                `templates/focus/${Date.now()}-${focusImage.name}`
            );
            await uploadBytes(focusRef, focusImage);
            const focusURL = await getDownloadURL(focusRef);

            // Save template to Firestore
            await addDoc(collection(db, "templates"), {
                title,
                displayImages: [displayURL],
                focusImage: focusURL,
                tags: tags.split(",").map((t) => t.trim()),
                status: "pending",
                createdBy: appUser.uid,
                createdAt: new Date(),
            });

            alert("Template submitted for approval");
            router.push("/editor");

        } catch (err) {
            console.error(err);
        }

        setLoading(false);
    };

    return (
        <div className="p-10 max-w-xl space-y-6">

            <h1 className="text-2xl font-bold">
                Create New Template
            </h1>

            <input
                type="text"
                placeholder="Template Title"
                className="w-full border p-2 rounded"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />

            <div>
                <p className="text-sm mb-1">Display Image</p>
                <input
                    type="file"
                    onChange={(e) =>
                        setDisplayImage(e.target.files?.[0] || null)
                    }
                />
            </div>

            <div>
                <p className="text-sm mb-1">Focus Image (AI Base)</p>
                <input
                    type="file"
                    onChange={(e) =>
                        setFocusImage(e.target.files?.[0] || null)
                    }
                />
            </div>

            <input
                type="text"
                placeholder="Tags (comma separated)"
                className="w-full border p-2 rounded"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
            />

            <button
                disabled={loading}
                onClick={handleSubmit}
                className="bg-gray-100 text-black px-6 py-3 rounded-xl hover:bg-gray-200 transition"
            >
                {loading ? "Submitting..." : "Submit Template"}
            </button>

        </div>
    );
}
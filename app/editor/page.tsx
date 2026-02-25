"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function EditorDashboard() {
    const { appUser, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && appUser?.role !== "editor") {
            router.push("/");
        }
    }, [appUser, loading, router]);

    if (loading) return <div className="p-10">Loading...</div>;
    if (appUser?.role !== "editor") return null;

    return (
        <div className="p-10">
            <h1 className="text-2xl font-bold mb-6">
                Editor Dashboard
            </h1>

            <button
                onClick={() => router.push("/editor/create")}
                className="bg-black text-white px-6 py-3 rounded-xl hover:opacity-90 transition"
            >
                Create Template
            </button>
        </div>
    );
}
"use client";

import { useState } from "react";

export default function ConnectGeminiModal({
    onConnected,
}: {
    onConnected: () => void;
}) {
    const [apiKey, setApiKey] = useState("");
    const [loading, setLoading] = useState(false);

    const handleConnect = async () => {
        if (!apiKey) return;

        setLoading(true);

        const res = await fetch("/api/connect-gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ apiKey }),
        });

        const data = await res.json();

        if (data.success) {
            onConnected();
        } else {
            alert("Invalid API key");
        }

        setLoading(false);
    };

    return (
        <div className="p-6 space-y-6">

            <h2 className="text-xl font-bold">
                Connect Your AI Account
            </h2>

            <p className="text-sm text-gray-600">
                To generate nail designs, connect your Gemini AI account.
                This only takes 1 minute.
            </p>

            <a
                href="https://aistudio.google.com"
                target="_blank"
                className="text-blue-600 underline"
            >
                👉 Get Free API Key
            </a>

            <input
                type="text"
                placeholder="Paste your API key here"
                className="w-full border p-2 rounded"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
            />

            <button
                onClick={handleConnect}
                disabled={loading}
                className="bg-black text-white px-6 py-2 rounded w-full"
            >
                {loading ? "Connecting..." : "Connect AI"}
            </button>

        </div>
    );
}
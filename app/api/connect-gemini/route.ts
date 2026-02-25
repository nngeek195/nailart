import { NextResponse } from "next/server";
import { adminDB } from "@/lib/firebaseAdmin";
import crypto from "crypto";

const encrypt = (text: string) => {
    const cipher = crypto.createCipheriv(
        "aes-256-ctr",
        Buffer.from(process.env.ENCRYPTION_KEY!),
        Buffer.alloc(16, 0)
    );
    return Buffer.concat([cipher.update(text), cipher.final()]).toString("hex");
};

export async function POST(req: Request) {
    const { apiKey } = await req.json();

    if (!apiKey) {
        return NextResponse.json({ success: false });
    }

    // 🔥 Simple validation call to Gemini
    const test = await fetch(
        "https://generativelanguage.googleapis.com/v1/models",
        {
            headers: {
                "x-goog-api-key": apiKey,
            },
        }
    );

    if (!test.ok) {
        return NextResponse.json({ success: false });
    }

    const encrypted = encrypt(apiKey);

    // Assume UID passed via auth middleware later
    await adminDB.collection("users").doc("USER_UID").update({
        geminiKeyEncrypted: encrypted,
        geminiConnected: true,
    });

    return NextResponse.json({ success: true });
}
import { NextResponse } from "next/server";
import { adminDB } from "@/lib/firebaseAdmin";
import admin from "firebase-admin";

export async function POST(req: Request) {

    try {

        const body = await req.json();
        const { uid, templateImage, userImage } = body;

        const userRef = adminDB.collection("users").doc(uid);
        const userSnap = await userRef.get();

        if (!userSnap.exists) {
            return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 400 });
        }

        const userData = userSnap.data();

        if (!userData?.credits || userData.credits <= 0) {
            return NextResponse.json({ error: "NO_CREDITS" }, { status: 400 });
        }

        // 🔥 deduct credit safely
        await userRef.update({
            credits: admin.firestore.FieldValue.increment(-1),
        });

        // 🔥 create async job
        const jobRef = await adminDB.collection("generatedImages").add({
            userId: uid,
            templateImage,
            originalImageUrl: userImage,
            status: "pending",
            createdAt: new Date(),
        });

        return NextResponse.json({
            jobId: jobRef.id,
        });

    } catch (err) {

        console.error(err);

        return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
    }
}
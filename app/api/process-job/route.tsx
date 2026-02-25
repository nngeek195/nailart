import { NextResponse } from "next/server";
import { adminDB } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {

    const { jobId } = await req.json();

    const jobRef = adminDB.collection("generatedImages").doc(jobId);

    // mark processing
    await jobRef.update({
        status: "processing",
    });

    // simulate Gemini AI work
    await new Promise(resolve => setTimeout(resolve, 5000));

    // mark complete
    await jobRef.update({
        status: "completed",
        generatedImageUrl: "https://via.placeholder.com/600"
    });

    return NextResponse.json({ success: true });
}
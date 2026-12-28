// src/app/api/ai-summery/questions/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    const backendRes = await fetch(`${BACKEND}/api/mobile/questions`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const data = await backendRes.json();

    console.log("Fetched Questions For AI Summery:", data);

    return NextResponse.json(data, { status: backendRes.status });
  } catch (error) {
    console.error("Error fetching Questions:", error);
    return NextResponse.json(
      { message: "Error fetching Questions" },
      { status: 500 }
    );
  }
}
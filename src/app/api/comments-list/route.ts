// src/app/api/fetchjobs/route.ts

import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

// Ensure correct method handling
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Add proper header handling
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    const backendRes = await fetch(`${BACKEND}/api/mobile/user/feed/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    if (!backendRes.ok) {
      const errorData = await backendRes.json();
      return NextResponse.json(errorData, { status: backendRes.status });
    }

    const data = await backendRes.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { message: "Error fetching comments", error: String(error) },
      { status: 500 }
    );
  }
}

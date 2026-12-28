// src/app/api/clear-notifications/route.ts

import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    let id: string | undefined;

    // Read body only once
    try {
      const body = await req.json();
      id = body?.id;
      console.log("Received ID:", id);
    } catch {
      console.log("No body provided");
    }

    const backendRes = await fetch(
      `${BACKEND}/api/mobile/notifications/remove`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          ...(id && { "Content-Type": "application/json" }),
        },
        ...(id && { body: JSON.stringify({ id }) }),
      }
    );

    if (!backendRes.ok) {
      const errorData = await backendRes.json().catch(() => ({}));
      return NextResponse.json(errorData, {
        status: backendRes.status,
      });
    }

    const data = await backendRes.json();

    return NextResponse.json(data, { status: 200 });

  } catch (error) {
    return NextResponse.json(
      {
        message: "Error processing request",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
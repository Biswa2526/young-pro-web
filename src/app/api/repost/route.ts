import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.BACKEND_URL!;

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json().catch(() => ({}));

    // Ensure action field is present (defaults to "add" for backward compatibility)
    if (!payload.action) {
      payload.action = "add";
    }

    // Read access token from cookies
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    console.log("Repost action:", payload.action, "| Access token:", accessToken ? "present" : "missing");

    const backendRes = await fetch(
      `${BACKEND_URL}/api/mobile/user/feed/share`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && {
            Authorization: `Bearer ${accessToken}`,
          }),
        },
        body: JSON.stringify(payload), // all fields optional
      }
    );

    const data = await backendRes.json().catch(() => ({}));

    console.log("Save job response from backend", data);

    if (!backendRes.ok) {
      return NextResponse.json(
        {
          status: "ERROR",
          message: data?.message || "Failed to repost",
        },
        { status: backendRes.status }
      );
    }

    return NextResponse.json(
      {
        status: "OK",
        data,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Repost proxy error:", err);

    return NextResponse.json(
      {
        status: "ERROR",
        message: err?.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}

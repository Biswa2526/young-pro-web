import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

export async function DELETE(req: NextRequest) {
  const BACKEND = process.env.BACKEND_URL!;
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    let body: { user_id?: string; push_token?: string } = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const userId = body?.user_id;
    const pushToken = body?.push_token ?? "";

    if (!userId || typeof userId !== "string") {
      return NextResponse.json(
        { message: "user_id is required" },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${BACKEND}/api/mobile/account/delete/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      
      body: JSON.stringify({ user_id: userId, push_token: pushToken }),
    });

    if (upstream.status === 204) {
      return NextResponse.json(
        { status: 200, message: "Account deleted successfully." },
        { status: 200 }
      );
    }

    let data: any = null;
    const text = await upstream.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!upstream.ok) {
      return NextResponse.json(
        { message: data?.message || "Failed to delete account" },
        { status: upstream.status }
      );
    }

    return NextResponse.json(
      data ?? { status: 200, message: "Account deleted successfully." },
      { status: upstream.status || 200 }
    );
  } catch (error: any) {
    console.error("delete-account proxy error:", error);
    return NextResponse.json(
      { message: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}

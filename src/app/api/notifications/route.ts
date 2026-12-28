import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token for notifications" },
        { status: 401 }
      );
    }

    console.log("Access token for notifications:", accessToken);
    console.log("Backend URL for notifications:", BACKEND);

    // Read request body
    const body = await req.json().catch(() => null);

    // Default pagination fallback
    const payload = {
      page: body?.page ?? 1,
      limit: body?.limit ?? 10,
      search_text: body?.search_text,
    };

    const res = await fetch(`${BACKEND}/api/mobile/notifications`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Notifications proxy error:", data);
      return NextResponse.json(
        { message: data?.message || "Failed to fetch notifications" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Notifications proxy exception:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

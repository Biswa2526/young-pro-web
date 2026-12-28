import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();

    const accessToken = cookieStore.get("access")?.value;
    const refreshToken = cookieStore.get("refresh")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    console.log("Access Token for get-user:", accessToken);
    console.log("Refresh Token for get-user:", refreshToken);

    // Read body from frontend (expects { id })
    const body = await req.json().catch(() => null);

    if (!body?.id) {
      return NextResponse.json(
        { message: "User id is required" },
        { status: 400 }
      );
    }

    const res = await fetch(`${BACKEND}/api/mobile/user/get-profile`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: body.id,
      }),
    });

    const data = await res.json();

    console.log("Profile data from route.ts:", data);

    if (!res.ok) {
      console.error("Profile proxy error:", data);
      return NextResponse.json(
        { message: data.message || "Failed to fetch profile" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Profile proxy exception:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

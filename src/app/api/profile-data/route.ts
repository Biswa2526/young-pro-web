import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    const refreshToken = cookieStore.get("refresh")?.value;

    console.log("Access Token for profile:", accessToken);
    console.log("Refresh Token for profile:", refreshToken);

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    const res = await fetch(`${BACKEND}/api/mobile/profile`, {
      method: "POST",
      credentials: "include",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Profile proxy error:", data);
      return NextResponse.json(
        { message: data.message || "Failed to fetch profile" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Profile proxy error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

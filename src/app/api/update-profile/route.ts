import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: No access token found" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const res = await fetch(`${BACKEND}/api/mobile/update-profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    let data: any = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok) {
      console.error("Update profile proxy error:", data || res.statusText);
      return NextResponse.json(
        {
          success: false,
          message:
            data?.message ||
            `Profile update failed with status ${res.status}`,
        },
        { status: res.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: data?.message || "Profile updated successfully",
      data: data?.data || data,
    });

  } catch (error: any) {
    console.error("Update profile internal error:", error?.message || error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error while updating profile",
      },
      { status: 500 }
    );
  }
}

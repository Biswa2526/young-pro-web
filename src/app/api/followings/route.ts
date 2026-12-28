import { NextRequest, NextResponse } from "next/server";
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

    const body = await req.json().catch(() => null);

    const payload: Record<string, any> = {
      page: body?.page ?? 1,
      limit: body?.limit ?? 10,
    };

    if (body?.job_sector) {
      payload.job_sector = body.job_sector;
    }

    const res = await fetch(`${BACKEND}/api/mobile/user/followings`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Followings proxy error:", data);
      return NextResponse.json(
        { message: data?.message || "Failed to fetch followings" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Followings proxy exception:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

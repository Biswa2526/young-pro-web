import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.BACKEND_URL!;

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json().catch(() => ({}));

    // Read access token from cookies
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    console.log("Access token for follow company:", accessToken);

    const backendRes = await fetch(
      `${BACKEND_URL}/api/mobile/company/follow`,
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

    console.log("Follow company response from backend", data);

    if (!backendRes.ok) {
      return NextResponse.json(
        {
          status: "ERROR",
          message: data?.message || "Failed to follow company",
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
    console.error("Follow company proxy error:", err);

    return NextResponse.json(
      {
        status: "ERROR",
        message: err?.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}

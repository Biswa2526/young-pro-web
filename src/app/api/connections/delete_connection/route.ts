import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.BACKEND_URL!;

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json().catch(() => ({}));

    console.log("Payload for delete connections", payload);

    // Read access token from cookies
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    console.log("Access token for delete connections:", accessToken);

    const backendRes = await fetch(
      `${BACKEND_URL}/api/mobile/user/delete-connections`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && {
            Authorization: `Bearer ${accessToken}`,
          }),
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await backendRes.json().catch(() => ({}));

    console.log("Delete connections response from backend", data);

    if (!backendRes.ok) {
      return NextResponse.json(
        {
          status: "ERROR",
          message: data?.message || "Failed to delete connections",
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
    console.error("Error deleting connections", err);

    return NextResponse.json(
      {
        status: "ERROR",
        message: err?.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}

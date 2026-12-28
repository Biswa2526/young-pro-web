import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.BACKEND_URL!;

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    console.log("Access token for delete comment:", accessToken);

    const jsonData = await req.json().catch(() => ({}));

    console.log("Delete comment received:", jsonData);

    const backendRes = await fetch(
      `${BACKEND_URL}/api/mobile/user/feed/update-comment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && {
            Authorization: `Bearer ${accessToken}`,
          }),
        },
        body: JSON.stringify(jsonData),
      }
    );

    const data = await backendRes.json().catch(() => ({}));

    console.log("Delete comment response from backend", data);

    if (!backendRes.ok) {
      return NextResponse.json(
        {
          status: "ERROR",
          message: data?.message || "Failed to delete comment",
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
    console.error("Delete comment proxy error:", err);

    return NextResponse.json(
      {
        status: "ERROR",
        message: err?.message || "Internal server error while deleting comment",
      },
      { status: 500 }
    );
  }
}

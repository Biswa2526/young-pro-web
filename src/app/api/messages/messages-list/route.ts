import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    console.log("Access token for messages:", accessToken);
    console.log("Backend URL for messages:", BACKEND);

    const body = await req.json();
    const { peer_id, page, limit } = body;

    if (!peer_id) {
      return NextResponse.json(
        { message: "peer_id is required" },
        { status: 400 }
      );
    }

    const res = await fetch(
      `${BACKEND}/api/mobile/user/conversation`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          peer_id,
          ...(page && { page }),
          ...(limit && { limit }),
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || "Failed to fetch conversation" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Conversation proxy error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

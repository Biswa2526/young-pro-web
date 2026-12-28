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

    console.log("Access token for send message:", accessToken);
    console.log("Backend URL for send message:", BACKEND);

    const formData = await req.formData();

    const peer_id = formData.get("peer_id");
    const message_text = formData.get("message_text");
    const message_media = formData.get("message_media"); // File | null

    if (!peer_id || (!message_text && !message_media)) {
      return NextResponse.json(
        { message: "peer_id and message_text or message_media required" },
        { status: 400 }
      );
    }

    const backendFormData = new FormData();
    backendFormData.append("peer_id", String(peer_id));

    if (message_text) {
      backendFormData.append("message_text", String(message_text));
    }

    if (message_media instanceof File) {
      backendFormData.append("message_media", message_media);
    }

    const res = await fetch(
      `${BACKEND}/api/mobile/user/conversation/add-message`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: backendFormData,
      }
    );

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || "Failed to send message" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Add message proxy error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

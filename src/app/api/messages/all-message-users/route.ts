import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token for messages" },
        { status: 401 }
      );
    }

    console.log("Access token for messsage users:", accessToken);
    console.log("Backend URL for message users:", BACKEND);

    const res = await fetch(`${BACKEND}/api/mobile/user/conversations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const data = await res.json();

    console.log("Message users API response data:", data);

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || "Failed to fetch message users" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

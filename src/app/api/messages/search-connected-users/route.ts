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
    console.log("Access token for search connected users:", accessToken);
    console.log("Backend URL for search connected users:", BACKEND);

    const body = await req.json();
    const { query } = body;
    if (!query) {
      return NextResponse.json(
        { message: "query is required" },
        { status: 400 }
      );
    }

    const res = await fetch(
      `${BACKEND}/api/mobile/user/conversations`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ search_text: query }),
      }
    );

    const data = await res.json();

    console.log("Data from backend for search connected users", data);

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || "Failed to search connected users" },
        { status: res.status }
      );
    }
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Search connected users proxy error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
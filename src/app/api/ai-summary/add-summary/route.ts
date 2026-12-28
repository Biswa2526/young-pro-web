// src/app/api/ai-summary/add-summary/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;
    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 },
      );
    }
    console.log("Access token to add summary: ", accessToken);

    const body = await request.json();
    console.log("Request body to add summary: ", body);
    const backendRes = await fetch(`${BACKEND}/api/mobile/add-summary`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });
    const data = await backendRes.json();
    console.log("Response from backend after adding summary: ", data);
    return NextResponse.json(data, { status: backendRes.status });
  } catch (error) {
    console.error("Error adding summary:", error);
    return NextResponse.json(
      { message: "Error adding summary" },
      { status: 500 },
    );
  }
}

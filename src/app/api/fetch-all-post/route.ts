// src/app/api/fetch-feeds/route.ts

import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: NextRequest) {
  try {
    // Parse the request body
    const body = await req.json();

    // Get access token from cookies
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    // Set defaults
    const page = body.page || 1;
    const limit = body.limit || 10;
    const search_text = body.search_text || ""; // ✓ ADD THIS LINE

    // Build request payload - INCLUDE search_text
    const requestPayload = {
      page,
      limit,
      ...(search_text && { search_text }), // ✓ ADD THIS LINE
    };

    console.log("Sending to backend:", requestPayload);

    // Call backend API
    const backendRes = await fetch(`${BACKEND}/api/mobile/feeds`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(requestPayload),
    });

    if (!backendRes.ok) {
      const errorData = await backendRes.json();
      console.error("Backend error:", errorData);
      return NextResponse.json(errorData, { status: backendRes.status });
    }

    const data = await backendRes.json();

    console.log("Backend response:", data);

    // Normalize response structure
    const normalizedResponse = {
      data: data?.data || data || [],
      total_count: data?.total_count || data?.count || 0,
      page: page,
      limit: limit,
      has_next_page: 
        data?.has_next_page !== undefined 
          ? data?.has_next_page 
          : (page * limit < (data?.total_count || data?.count || 0)),
    };

    console.log("Normalized response:", normalizedResponse);

    return NextResponse.json(normalizedResponse, { status: 200 });
  } catch (error) {
    console.error("Error fetching feeds:", error);
    return NextResponse.json(
      { 
        message: "Error fetching feeds", 
        error: error instanceof Error ? error.message : String(error) 
      },
      { status: 500 }
    );
  }
}
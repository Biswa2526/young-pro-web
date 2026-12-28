// src/app/api/company-jobs/route.ts

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

interface JobsListRequest {
  limit: number;
  page: number;
  id: string;
}

const BACKEND = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
  try {
    if (!BACKEND) {
      console.error("❌ BACKEND_URL not configured");
      return NextResponse.json(
        { success: false, error: "Backend URL not configured" },
        { status: 500 }
      );
    }

    // 🔐 Get token
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      console.warn("⚠️ No access token found in cookies");
      return NextResponse.json(
        { success: false, message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    // 📦 Parse body
    let body: JobsListRequest;
    try {
      body = await request.json();
    } catch {
      console.error("❌ Invalid JSON body");
      return NextResponse.json(
        { success: false, error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    if (!body.limit || !body.page || !body.id) {
      console.error("❌ Missing required fields:", body);
      return NextResponse.json(
        { success: false, error: "Missing required fields: limit, page, id" },
        { status: 400 }
      );
    }

    console.log("📤 Company Jobs Request Body:", body);

    // 📡 Call backend
    const response = await fetch(`${BACKEND}/api/mobile/company/similar-jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      console.error("❌ Backend error status:", response.status);
      const errorData = await response.json().catch(() => ({}));

      return NextResponse.json(
        {
          success: false,
          error: `Backend error: ${response.status}`,
          backend: errorData,
        },
        { status: response.status }
      );
    }

    const backendData = await response.json();

    console.log("📥 Raw backend response:", backendData);

    // ✅ Normalize response for frontend
    const normalized = {
      jobs: backendData?.data?.result || [],
      count: backendData?.data?.count || 0,
      total_count: backendData?.data?.total_count || 0,
      message: backendData?.message || "Success",
    };

    console.log("✅ Normalized company jobs response:", normalized);

    return NextResponse.json(
      {
        success: true,
        data: normalized,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("🔥 Company jobs API crashed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

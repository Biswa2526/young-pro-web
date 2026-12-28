import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.BACKEND_URL!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { id } = body; 

    if (!id) {
      return NextResponse.json(
        {
          status: "ERROR",
          message: "Company ID is required",
        },
        { status: 400 }
      );
    }

    // Read access token from cookies
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    // console.log("Fetching Company details for id:", id);
    // console.log("Access token:", accessToken);
    // console.log("Backend URL:", BACKEND_URL);

    const backendRes = await fetch(
      `${BACKEND_URL}/api/mobile/company-details`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken && {
            Authorization: `Bearer ${accessToken}`,
          }),
        },
        body: JSON.stringify({ id }),
      }
    );

    console.log("Backend response:", backendRes);

    const data = await backendRes.json();

    console.log("Company details response from backend:", data);

    if (!backendRes.ok) {
      return NextResponse.json(
        {
          status: "ERROR",
          message: data?.message || "Failed to fetch job details",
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
    console.error("Company details proxy error:", err);

    return NextResponse.json(
      {
        status: "ERROR",
        message: err?.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
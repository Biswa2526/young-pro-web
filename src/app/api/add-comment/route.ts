import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.BACKEND_URL!;

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    console.log("Access token for add comment:", accessToken);

    const contentTypeHeader = req.headers.get("content-type");
    let backendRes: Response;

    if (contentTypeHeader?.includes("multipart/form-data")) {
      // ✅ For file uploads, pass FormData directly
      const formData = await req.formData();
      
      console.log("✅ FormData received:", {
        fields: Array.from(formData.entries()).map(([key, value]) => ({
          key,
          type: value instanceof File ? 'File' : 'String',
          size: value instanceof File ? value.size : 'N/A',
          name: value instanceof File ? value.name : 'N/A'
        }))
      });

      backendRes = await fetch(
        `${BACKEND_URL}/api/mobile/user/feed/add-comment`,
        {
          method: "POST",
          headers: {
            // ✅ DO NOT set Content-Type for FormData
            // fetch will auto-set it with correct boundary
            ...(accessToken && {
              Authorization: `Bearer ${accessToken}`,
            }),
          },
          body: formData,  // ✅ FormData passed directly
        }
      );
    } else {
      // For JSON payload
      const jsonData = await req.json().catch(() => ({}));
      
      console.log("Text comment received:", jsonData);

      backendRes = await fetch(
        `${BACKEND_URL}/api/mobile/user/feed/add-comment`,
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
    }

    const data = await backendRes.json().catch(() => ({}));

    console.log("Add comment response from backend", data);

    if (!backendRes.ok) {
      return NextResponse.json(
        {
          status: "ERROR",
          message: data?.message || "Failed to add comment",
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
    console.error("Add comment proxy error:", err);

    return NextResponse.json(
      {
        status: "ERROR",
        message: err?.message || "Internal server error while adding comment",
      },
      { status: 500 }
    );
  }
}
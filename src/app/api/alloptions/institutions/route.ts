// src/app/api/alloptions/institutions/route.ts
import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function GET(req: NextRequest) {
  try {
    // Validate environment
    if (!BACKEND) {
      console.error("BACKEND_URL is not configured");
      return NextResponse.json(
        { status: "ERROR", message: "Server configuration error" },
        { status: 500 }
      );
    }

    // Get authentication token
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;
    
    if (!accessToken) {
      return NextResponse.json(
        { status: "ERROR", message: "Unauthorized: No access token" },
        { status: 401 }
      );
    }

    // Make request to backend with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const backendUrl = `${BACKEND}/api/mobile/institutions`;
    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
      },
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    // Handle backend errors
    if (!response.ok) {
      const errorData = await response.text().catch(() => 'No error details');
      console.error(`Backend error ${response.status}:`, errorData);
      
      return NextResponse.json(
        { 
          status: "ERROR", 
          message: `Backend error: ${response.statusText}`,
          details: errorData
        },
        { status: response.status }
      );
    }

    // Parse and return successful response
    const data = await response.json();
    
    return NextResponse.json(data, {
      status: response.status,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      }
    });

  } catch (error: any) {
    console.error("Proxy error in Institutions API:", error);
    
    let statusCode = 500;
    let errorMessage = "Internal server error";
    
    if (error.name === 'AbortError') {
      statusCode = 504;
      errorMessage = "Request timeout";
    } else if (error.code === 'ECONNREFUSED') {
      statusCode = 502;
      errorMessage = "Cannot connect to backend server";
    }
    
    return NextResponse.json(
      { 
        status: "ERROR", 
        message: errorMessage,
        details: error.message 
      },
      { status: statusCode }
    );
  }
}
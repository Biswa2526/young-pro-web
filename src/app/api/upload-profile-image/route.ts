import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_URL;

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    console.log("Access token for upload profile image:", accessToken);

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    //READ FORMDATA (NOT JSON)
    const formData = await req.formData();

    console.log("Form data for upload profile image:", formData);

    const res = await fetch(`${BACKEND}/api/mobile/V1/upload-profile-img`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`, // NO Content-Type
      },
      body: formData, // ✅ forward as-is
    });

    const text = await res.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }

    if (!res.ok) {
      console.error("upload profile image proxy error:", data);
      return NextResponse.json(
        { message: data.message || "Profile image upload failed" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("upload profile image proxy error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

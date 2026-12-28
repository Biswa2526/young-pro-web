import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const token = (await cookies()).get("access")?.value;
  if (!token) {
    return NextResponse.json(
      { status: "ERROR", message: "Unauthorized" },
      { status: 401 }
    );
  }

  const res = await fetch(
    `${process.env.BACKEND_URL}/api/mobile/user/terms-status`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    }
  );

  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}

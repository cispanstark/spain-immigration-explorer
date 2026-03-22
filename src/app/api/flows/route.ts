import { NextRequest, NextResponse } from "next/server";
import { getFlowsByYear } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const continent = searchParams.get("continent") || undefined;

  try {
    const data = getFlowsByYear(continent);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("Flows API error:", error);
    return NextResponse.json({ error: "Failed to fetch flow data" }, { status: 500 });
  }
}

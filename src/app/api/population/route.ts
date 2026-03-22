import { NextRequest, NextResponse } from "next/server";
import { getFlowsByCcaaForYear } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const year = parseInt(searchParams.get("year") || "2024");
  const continent = searchParams.get("continent") || undefined;

  try {
    const data = getFlowsByCcaaForYear(year, continent);
    const total = data.reduce((sum, d) => sum + d.total, 0);
    return NextResponse.json({ year, data, total });
  } catch (error) {
    console.error("Population API error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}

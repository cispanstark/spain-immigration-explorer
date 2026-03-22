import { NextRequest, NextResponse } from "next/server";
import { getTopNationalities, getTopNationalitiesByCcaa, getContinentBreakdown } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const year = parseInt(searchParams.get("year") || "2024");
  const ccaa = searchParams.get("ccaa") || undefined;
  const continent = searchParams.get("continent") || undefined;
  const limit = parseInt(searchParams.get("limit") || "15");

  try {
    // If a CCAA is selected, use flow data for nationality breakdown
    const nationalities = ccaa
      ? getTopNationalitiesByCcaa(year, ccaa, limit)
      : getTopNationalities(year, continent, limit);

    const continents = getContinentBreakdown(year);
    const total = continents.reduce((sum, c) => sum + c.total, 0);
    const continentsWithPercent = continents.map((c) => ({
      ...c,
      percentage: total > 0 ? (c.total / total) * 100 : 0,
    }));

    return NextResponse.json({
      year,
      nationalities,
      continents: continentsWithPercent,
    });
  } catch (error) {
    console.error("Nationalities API error:", error);
    return NextResponse.json({ error: "Failed to fetch nationalities" }, { status: 500 });
  }
}

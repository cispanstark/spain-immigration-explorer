import { NextResponse } from "next/server";
import { getAvailableYears, getRegions, getContinents } from "@/lib/queries";

export async function GET() {
  try {
    const years = getAvailableYears();
    const regions = getRegions();
    const continents = getContinents();

    return NextResponse.json({ years, regions, continents });
  } catch (error) {
    console.error("Filters API error:", error);
    return NextResponse.json({ error: "Failed to fetch filters" }, { status: 500 });
  }
}

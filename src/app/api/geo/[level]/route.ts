import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ level: string }> }
) {
  const { level } = await params;
  const validLevels = ["ccaa", "provinces", "municipalities"];

  if (!validLevels.includes(level)) {
    return NextResponse.json({ error: "Invalid level" }, { status: 400 });
  }

  const geoPath = path.join(process.cwd(), "etl", "data", "geo", `${level}.geojson`);

  if (!fs.existsSync(geoPath)) {
    return NextResponse.json({ error: "GeoJSON not found" }, { status: 404 });
  }

  const geojson = JSON.parse(fs.readFileSync(geoPath, "utf-8"));
  return NextResponse.json(geojson, {
    headers: {
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}

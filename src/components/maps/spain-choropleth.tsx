"use client";

import { useEffect, useRef, useState } from "react";
import * as d3Geo from "d3-geo";
import * as d3Scale from "d3-scale";
import * as d3ScaleChromatic from "d3-scale-chromatic";
import type { Locale } from "@/lib/types";
import { t } from "@/i18n";
import { formatNumber } from "@/lib/utils";

interface CcaaFeature {
  type: "Feature";
  properties: {
    cod_ccaa?: string;
    codigo?: string;
    code?: string;
    name?: string;
    nombre?: string;
    texto?: string;
    [key: string]: unknown;
  };
  geometry: GeoJSON.Geometry;
}

interface GeoJsonData {
  type: "FeatureCollection";
  features: CcaaFeature[];
}

interface MapData {
  ccaa_code: string;
  ccaa_name: string;
  total: number;
}

interface SpainChoroplethProps {
  locale: Locale;
  data: MapData[];
  onCcaaClick?: (code: string) => void;
}

// Map CCAA codes from GeoJSON properties to our 2-digit codes
function getCcaaCode(properties: CcaaFeature["properties"]): string | null {
  const raw = properties.cod_ccaa || properties.codigo || properties.code || "";
  if (!raw) return null;
  return String(raw).padStart(2, "0");
}

export function SpainChoropleth({ locale, data, onCcaaClick }: SpainChoroplethProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [geojson, setGeojson] = useState<GeoJsonData | null>(null);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    name: string;
    value: number;
  } | null>(null);

  // Load GeoJSON
  useEffect(() => {
    fetch("/api/geo/ccaa")
      .then((res) => res.json())
      .then((data) => setGeojson(data))
      .catch(console.error);
  }, []);

  // Render map
  useEffect(() => {
    if (!svgRef.current || !geojson || !data?.length) return;

    const svg = svgRef.current;
    const width = svg.clientWidth || 600;
    const height = svg.clientHeight || 400;

    // Clear previous rendering
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // Build lookup
    const dataMap = new Map(data.map((d) => [d.ccaa_code, d]));
    const values = data.map((d) => d.total);
    const maxVal = Math.max(...values);

    // Color scale
    const colorScale = d3Scale
      .scaleSequential(d3ScaleChromatic.interpolateBlues)
      .domain([0, maxVal]);

    // Projection — centered on Spain peninsula
    const projection = d3Geo
      .geoMercator()
      .center([-3.7, 40.0])
      .scale(2200)
      .translate([width / 2, height / 2]);

    const pathGenerator = d3Geo.geoPath().projection(projection);

    // Separate Canary Islands for offset rendering
    const peninsulaFeatures: CcaaFeature[] = [];
    const canaryFeatures: CcaaFeature[] = [];

    for (const feature of geojson.features) {
      const code = getCcaaCode(feature.properties);
      if (code === "05") {
        canaryFeatures.push(feature);
      } else {
        peninsulaFeatures.push(feature);
      }
    }

    // Draw peninsula features
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    svg.appendChild(g);

    for (const feature of peninsulaFeatures) {
      const code = getCcaaCode(feature.properties);
      const d = code ? dataMap.get(code) : null;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", pathGenerator(feature as d3Geo.GeoPermissibleObjects) || "");
      path.setAttribute("fill", d ? colorScale(d.total) : "#27272a");
      path.setAttribute("stroke", "#3f3f46");
      path.setAttribute("stroke-width", "0.5");
      path.setAttribute("class", "cursor-pointer transition-opacity hover:opacity-80");

      path.addEventListener("mouseenter", (e) => {
        const name = d?.ccaa_name || feature.properties.name || feature.properties.nombre || "Unknown";
        setTooltip({
          x: (e as MouseEvent).offsetX,
          y: (e as MouseEvent).offsetY,
          name,
          value: d?.total || 0,
        });
      });
      path.addEventListener("mouseleave", () => setTooltip(null));
      path.addEventListener("click", () => {
        if (code && onCcaaClick) onCcaaClick(code);
      });

      g.appendChild(path);
    }

    // Draw Canary Islands with offset
    if (canaryFeatures.length > 0) {
      const canaryG = document.createElementNS("http://www.w3.org/2000/svg", "g");
      // Position Canary Islands below the peninsula on the left
      canaryG.setAttribute("transform", `translate(180, -120)`);
      svg.appendChild(canaryG);

      // Draw a box around the Canaries
      const box = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      box.setAttribute("x", "10");
      box.setAttribute("y", String(height - 130));
      box.setAttribute("width", "140");
      box.setAttribute("height", "80");
      box.setAttribute("fill", "none");
      box.setAttribute("stroke", "#3f3f46");
      box.setAttribute("stroke-width", "0.5");
      box.setAttribute("stroke-dasharray", "3,3");
      canaryG.appendChild(box);

      for (const feature of canaryFeatures) {
        const code = getCcaaCode(feature.properties);
        const d = code ? dataMap.get(code) : null;
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathGenerator(feature as d3Geo.GeoPermissibleObjects) || "");
        path.setAttribute("fill", d ? colorScale(d.total) : "#27272a");
        path.setAttribute("stroke", "#3f3f46");
        path.setAttribute("stroke-width", "0.5");
        path.setAttribute("class", "cursor-pointer transition-opacity hover:opacity-80");

        path.addEventListener("mouseenter", (e) => {
          const name = d?.ccaa_name || "Canarias";
          setTooltip({
            x: (e as MouseEvent).offsetX + 180,
            y: (e as MouseEvent).offsetY - 120,
            name,
            value: d?.total || 0,
          });
        });
        path.addEventListener("mouseleave", () => setTooltip(null));
        path.addEventListener("click", () => {
          if (code && onCcaaClick) onCcaaClick(code);
        });

        canaryG.appendChild(path);
      }
    }
  }, [geojson, data, onCcaaClick]);

  return (
    <div className="relative h-full">
      <h3 className="mb-3 text-sm font-medium text-zinc-400">
        {t(locale, "charts.mapTitle")}
      </h3>
      <svg
        ref={svgRef}
        className="h-[350px] w-full"
        viewBox="0 0 600 400"
        preserveAspectRatio="xMidYMid meet"
      />
      {tooltip && (
        <div
          className="pointer-events-none absolute rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm shadow-lg"
          style={{
            left: tooltip.x + 10,
            top: tooltip.y - 40,
          }}
        >
          <p className="font-medium text-white">{tooltip.name}</p>
          <p className="text-zinc-400">{formatNumber(tooltip.value)}</p>
        </div>
      )}
    </div>
  );
}

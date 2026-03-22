// Shared TypeScript interfaces

export interface CcaaData {
  ccaa_code: string;
  ccaa_name: string;
  total: number;
}

export interface PopulationResponse {
  year: number;
  data: CcaaData[];
  total: number;
}

export interface NationalityData {
  nationality: string;
  continent: string;
  total: number;
}

export interface NationalitiesResponse {
  year: number;
  ccaa?: string;
  data: NationalityData[];
}

export interface FlowData {
  year: number;
  total_flows: number;
}

export interface FlowsResponse {
  data: FlowData[];
}

export interface ContinentData {
  continent: string;
  total: number;
  percentage: number;
}

export interface FilterOptions {
  years: number[];
  regions: { code: string; name: string }[];
  continents: string[];
}

export interface DashboardFilters {
  year: number;
  ccaa?: string;
  continent?: string;
}

export type Locale = "es" | "en";

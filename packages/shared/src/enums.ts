import { z } from "zod";

export const CIVIL_DOMAINS = [
  "structural",
  "geotechnical",
  "transportation",
  "water_resources",
  "environmental",
  "construction_management",
  "surveying_gis",
  "materials",
  "earthquake_seismic",
  "urban_planning",
] as const;

export type CivilDomain = (typeof CIVIL_DOMAINS)[number];

export const CIVIL_DOMAIN_LABELS: Record<CivilDomain, string> = {
  structural: "Structural",
  geotechnical: "Geotechnical",
  transportation: "Transportation",
  water_resources: "Water Resources / Hydraulics",
  environmental: "Environmental",
  construction_management: "Construction Management",
  surveying_gis: "Surveying / GIS",
  materials: "Materials",
  earthquake_seismic: "Earthquake / Seismic",
  urban_planning: "Urban Planning / Infrastructure",
};

export const CONTENT_TYPES = [
  "article",
  "case_study",
  "tutorial",
  "design_note",
  "site_report",
  "opinion",
] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  article: "Article",
  case_study: "Case Study",
  tutorial: "Tutorial",
  design_note: "Design Note",
  site_report: "Site Report",
  opinion: "Opinion",
};

export const USER_ROLES = ["user", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ARTICLE_STATUSES = ["draft", "published", "hidden"] as const;
export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

export const civilDomainSchema = z.enum(CIVIL_DOMAINS);
export const contentTypeSchema = z.enum(CONTENT_TYPES);
export const userRoleSchema = z.enum(USER_ROLES);
export const articleStatusSchema = z.enum(ARTICLE_STATUSES);

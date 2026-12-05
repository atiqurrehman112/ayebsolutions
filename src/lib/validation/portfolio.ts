import { z } from "zod";

import {
  contentStatusSchema,
  identifierSchema,
  optionalTextSchema,
  requireAtLeastOneField,
  slugSchema,
  summarySchema,
  titleSchema,
} from "./shared";

const portfolioProjectObjectSchema = z.strictObject({
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema,
  challenge: optionalTextSchema,
  solution: optionalTextSchema,
  category_id: identifierSchema.nullable().optional(),
  project_type: z.string().trim().min(2).max(100),
  technologies: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  features: z.json().default([]),
  content: z.json().default({}),
  status: contentStatusSchema.default("draft"),
  is_featured: z.boolean().default(false),
  published_at: z.iso.datetime().nullable().optional(),
  meta_title: z.string().trim().max(70).nullable().optional(),
  meta_description: z.string().trim().max(180).nullable().optional(),
  client_name: z.string().trim().max(180).nullable().optional(),
  client_industry: z.string().trim().max(140).nullable().optional(),
  client_location: z.string().trim().max(180).nullable().optional(),
  is_confidential: z.boolean().default(false),
  live_url: z.url().max(500).nullable().optional(),
  github_url: z.url().max(500).nullable().optional(),
  case_study_url: z.url().max(500).nullable().optional(),
  demo_video_url: z.url().max(500).nullable().optional(),
  client_challenge: z.string().trim().max(10_000).nullable().optional(),
  our_solution: z.string().trim().max(10_000).nullable().optional(),
  development_process: z.string().trim().max(10_000).nullable().optional(),
  key_features: z.array(z.string().trim().min(1).max(180)).max(50).default([]),
  technical_highlights: z
    .array(z.string().trim().min(1).max(240))
    .max(50)
    .default([]),
  integrations: z.array(z.string().trim().min(1).max(180)).max(50).default([]),
  security_considerations: z.string().trim().max(5_000).nullable().optional(),
  services_delivered: z
    .array(z.string().trim().min(1).max(120))
    .max(30)
    .default([]),
  result_metrics: z
    .array(
      z.strictObject({
        label: z.string().trim().min(1).max(100),
        value: z.string().trim().min(1).max(100),
        description: z.string().trim().max(300).default(""),
      }),
    )
    .max(20)
    .default([]),
  start_date: z.iso.date().nullable().optional(),
  completion_date: z.iso.date().nullable().optional(),
  duration: z.string().trim().max(120).nullable().optional(),
  canonical_url: z.url().max(500).nullable().optional(),
  featured_media_id: identifierSchema.nullable().optional(),
  hero_media_id: identifierSchema.nullable().optional(),
  open_graph_media_id: identifierSchema.nullable().optional(),
});

export const portfolioProjectSchema = portfolioProjectObjectSchema.refine(
  (value) =>
    !value.start_date ||
    !value.completion_date ||
    value.completion_date >= value.start_date,
  {
    message: "Completion date must be on or after the start date.",
    path: ["completion_date"],
  },
);

export const portfolioProjectUpdateSchema = requireAtLeastOneField(
  portfolioProjectObjectSchema,
);

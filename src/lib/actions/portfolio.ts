"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { requireAdmin } from "@/lib/auth/auth";
import { getPermissions } from "@/lib/auth/permissions";
import { createDatabaseClient } from "@/lib/database";
import { PortfolioRepository } from "@/lib/database/repositories/portfolio-repository";
import {
  portfolioProjectSchema,
  portfolioProjectUpdateSchema,
} from "@/lib/validation/portfolio";
import type { Json } from "@/types/database";
import { z } from "zod";
import type { PortfolioActionState } from "./action-states";

class PortfolioPermissionError extends Error {}

async function requirePortfolioPermission(operation: "delete" | "write") {
  const user = await requireAdmin();
  const permissions = getPermissions(user.role);

  if (!permissions.canManageContent) {
    throw new PortfolioPermissionError(
      "Your viewer role has read-only portfolio access.",
    );
  }
  if (operation === "delete" && user.role !== "admin") {
    throw new PortfolioPermissionError(
      "Only administrators can permanently delete projects.",
    );
  }

  return user;
}

function parseTechnologies(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((technology) => technology.trim())
    .filter(Boolean);
}

const nullable = (value: FormDataEntryValue | null) =>
  String(value ?? "").trim() || null;

function parseList(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseMetrics(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label = "", metricValue = "", ...description] = line
        .split("|")
        .map((item) => item.trim());
      return {
        label,
        value: metricValue,
        description: description.join(" | "),
      };
    });
}

function projectFormValues(formData: FormData) {
  return {
    title: formData.get("title"),
    slug: formData.get("slug"),
    summary: formData.get("summary"),
    category_id: formData.get("category_id") || null,
    project_type: formData.get("project_type"),
    technologies: parseTechnologies(formData.get("technologies")),
    content: { body: String(formData.get("content") ?? "") } satisfies Json,
    status: formData.get("status"),
    is_featured: formData.get("is_featured") === "on",
    meta_title: formData.get("meta_title") || null,
    meta_description: formData.get("meta_description") || null,
    client_name: nullable(formData.get("client_name")),
    client_industry: nullable(formData.get("client_industry")),
    client_location: nullable(formData.get("client_location")),
    is_confidential: formData.get("is_confidential") === "on",
    live_url: nullable(formData.get("live_url")),
    github_url: nullable(formData.get("github_url")),
    case_study_url: nullable(formData.get("case_study_url")),
    demo_video_url: nullable(formData.get("demo_video_url")),
    client_challenge: nullable(formData.get("client_challenge")),
    our_solution: nullable(formData.get("our_solution")),
    development_process: nullable(formData.get("development_process")),
    key_features: parseList(formData.get("key_features")),
    technical_highlights: parseList(formData.get("technical_highlights")),
    integrations: parseList(formData.get("integrations")),
    security_considerations: nullable(formData.get("security_considerations")),
    services_delivered: parseList(formData.get("services_delivered")),
    result_metrics: parseMetrics(formData.get("result_metrics")),
    start_date: nullable(formData.get("start_date")),
    completion_date: nullable(formData.get("completion_date")),
    duration: nullable(formData.get("duration")),
    canonical_url: nullable(formData.get("canonical_url")),
    featured_media_id: nullable(formData.get("featured_media_id")),
    hero_media_id: nullable(formData.get("hero_media_id")),
    open_graph_media_id: nullable(formData.get("open_graph_media_id")),
  };
}

const mediaRoles = [
  "gallery",
  "screenshot",
  "mobile",
  "desktop",
  "before",
  "after",
] as const;

function projectMediaValues(formData: FormData) {
  const seen = new Set<string>();
  return mediaRoles.flatMap((role) =>
    formData
      .getAll(`media_${role}`)
      .map(String)
      .filter((id) => z.uuid().safeParse(id).success && !seen.has(id))
      .map((media_id, sort_order) => {
        seen.add(media_id);
        return { media_id, media_role: role, sort_order };
      }),
  );
}

function validationFailure(
  errors: Record<string, string[] | undefined>,
): PortfolioActionState {
  const fieldErrors = Object.fromEntries(
    Object.entries(errors).filter((entry): entry is [string, string[]] =>
      Boolean(entry[1]?.length),
    ),
  );
  return {
    fieldErrors,
    message: "Review the highlighted fields and try again.",
    status: "error",
  };
}

function actionFailure(error: unknown): PortfolioActionState {
  return {
    message:
      error instanceof PortfolioPermissionError
        ? error.message
        : "The portfolio change could not be completed. Please try again.",
    status: "error",
  };
}

function revalidatePortfolio(...slugs: readonly (string | null | undefined)[]) {
  revalidateTag("portfolio");
  revalidateTag("search");
  revalidatePath("/admin/portfolio");
  revalidatePath("/portfolio");
  for (const slug of new Set(
    slugs.filter((item): item is string => Boolean(item)),
  ))
    revalidatePath(`/portfolio/${slug}`);
}

export async function createPortfolioProject(
  _previousState: PortfolioActionState,
  formData: FormData,
): Promise<PortfolioActionState> {
  const parsed = portfolioProjectSchema.safeParse({
    ...projectFormValues(formData),
    features: [],
  });
  if (!parsed.success)
    return validationFailure(parsed.error.flatten().fieldErrors);

  try {
    await requirePortfolioPermission("write");
    const repository = new PortfolioRepository(await createDatabaseClient());
    const project = await repository.create(parsed.data);
    await repository.replaceMediaLinks(
      project.id,
      projectMediaValues(formData),
    );
    revalidatePortfolio(project.slug);
    return { message: "Project created successfully.", status: "success" };
  } catch (error) {
    return actionFailure(error);
  }
}

export async function updatePortfolioProject(
  _previousState: PortfolioActionState,
  formData: FormData,
): Promise<PortfolioActionState> {
  const id = String(formData.get("id") ?? "");
  const parsed = portfolioProjectUpdateSchema.safeParse(
    projectFormValues(formData),
  );
  if (!z.uuid().safeParse(id).success) {
    return { message: "A valid project ID is required.", status: "error" };
  }
  if (!parsed.success)
    return validationFailure(parsed.error.flatten().fieldErrors);

  try {
    await requirePortfolioPermission("write");
    const repository = new PortfolioRepository(await createDatabaseClient());
    const previous = await repository.findById(id);
    const project = await repository.update(id, parsed.data);
    await repository.replaceMediaLinks(
      project.id,
      projectMediaValues(formData),
    );
    revalidatePortfolio(previous?.slug, project.slug);
    return { message: "Project updated successfully.", status: "success" };
  } catch (error) {
    return actionFailure(error);
  }
}

async function runLifecycleAction(
  id: string,
  operation: "archive" | "delete" | "publish" | "restore" | "unpublish",
): Promise<PortfolioActionState> {
  try {
    await requirePortfolioPermission(
      operation === "delete" ? "delete" : "write",
    );
    const repository = new PortfolioRepository(await createDatabaseClient());

    const project = await repository.findById(id);
    if (operation === "delete") await repository.delete(id);
    if (operation === "archive") await repository.archive(id);
    if (operation === "publish") await repository.publish(id);
    if (operation === "restore") await repository.restore(id);
    if (operation === "unpublish") await repository.setStatus(id, "draft");

    revalidatePortfolio(project?.slug);
    const messages = {
      archive: "Project archived successfully.",
      delete: "Project deleted successfully.",
      publish: "Project published successfully.",
      restore: "Project restored to draft.",
      unpublish: "Project returned to draft.",
    } as const;
    return {
      message: messages[operation],
      status: "success",
    };
  } catch (error) {
    return actionFailure(error);
  }
}

export async function deletePortfolioProject(id: string) {
  return runLifecycleAction(id, "delete");
}

export async function publishPortfolioProject(id: string) {
  return runLifecycleAction(id, "publish");
}

export async function unpublishPortfolioProject(id: string) {
  return runLifecycleAction(id, "unpublish");
}

export async function archivePortfolioProject(id: string) {
  return runLifecycleAction(id, "archive");
}

export async function restorePortfolioProject(id: string) {
  return runLifecycleAction(id, "restore");
}

export async function movePortfolioProjectToReview(id: string) {
  try {
    await requirePortfolioPermission("write");
    const repository = new PortfolioRepository(await createDatabaseClient());
    await repository.setStatus(id, "review");
    revalidatePortfolio();
    return {
      message: "Project moved to review.",
      status: "success",
    } satisfies PortfolioActionState;
  } catch (error) {
    return actionFailure(error);
  }
}

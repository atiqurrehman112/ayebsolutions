"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/overlays";
import {
  createPortfolioProject,
  updatePortfolioProject,
} from "@/lib/actions/portfolio";
import { initialPortfolioActionState } from "@/lib/actions/action-states";
import type {
  CategoryRow,
  MediaLibraryRow,
  PortfolioProjectRow,
} from "@/types/database";
import styles from "./admin-portfolio.module.css";
import type { PortfolioMediaLink } from "@/lib/database/repositories/portfolio-repository";

interface Props {
  readonly categories: readonly Pick<CategoryRow, "id" | "name" | "slug">[];
  readonly mode: "create" | "edit";
  readonly project?: PortfolioProjectRow;
  readonly media: readonly MediaLibraryRow[];
  readonly mediaLinks: readonly PortfolioMediaLink[];
}

function contentText(project?: PortfolioProjectRow) {
  const content = project?.content;
  if (!content || typeof content !== "object" || !("body" in content))
    return "";
  return typeof content.body === "string" ? content.body : "";
}

function metricsText(project?: PortfolioProjectRow) {
  if (!Array.isArray(project?.result_metrics)) return "";
  return project.result_metrics
    .flatMap((metric) => {
      if (!metric || typeof metric !== "object" || Array.isArray(metric))
        return [];
      const label = typeof metric.label === "string" ? metric.label : "";
      const value = typeof metric.value === "string" ? metric.value : "";
      const description =
        typeof metric.description === "string" ? metric.description : "";
      return label && value ? [`${label} | ${value} | ${description}`] : [];
    })
    .join("\n");
}

export function PortfolioProjectDialog({
  categories,
  media,
  mediaLinks,
  mode,
  project,
}: Props) {
  const [open, setOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const action =
    mode === "create" ? createPortfolioProject : updatePortfolioProject;
  const [state, formAction, pending] = useActionState(
    action,
    initialPortfolioActionState,
  );
  useEffect(() => {
    if (state.status === "success") {
      setDirty(false);
      setOpen(false);
    }
  }, [state.status]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const fieldError = (name: string) => state.fieldErrors?.[name]?.[0];

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && dirty && !window.confirm("Discard unsaved changes?"))
          return;
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          size={mode === "create" ? "lg" : "sm"}
          variant={mode === "create" ? "default" : "outline"}
        >
          {mode === "create" ? (
            <Plus aria-hidden="true" />
          ) : (
            <Pencil aria-hidden="true" />
          )}
          {mode === "create" ? "Create project" : "Edit"}
        </Button>
      </DialogTrigger>
      <DialogContent className={styles.dialog}>
        <DialogHeader>
          <DialogTitle>
            {mode === "create"
              ? "Create portfolio project"
              : `Edit ${project?.title}`}
          </DialogTitle>
          <DialogDescription>
            Use concise, truthful project content. Required fields are marked.
          </DialogDescription>
        </DialogHeader>
        <form
          action={formAction}
          className={styles.projectForm}
          onChange={() => setDirty(true)}
        >
          {project ? (
            <input name="id" type="hidden" value={project.id} />
          ) : null}
          <fieldset className={styles.editorSection}>
            <legend>Overview</legend>
            <div className={styles.formGrid}>
              <Field
                error={fieldError("title")}
                label="Title"
                name="title"
                required
                defaultValue={project?.title}
              />
              <Field
                error={fieldError("slug")}
                label="Slug"
                name="slug"
                required
                defaultValue={project?.slug}
              />
              <Field
                error={fieldError("project_type")}
                label="Project type"
                name="project_type"
                required
                defaultValue={project?.project_type}
              />
              <label>
                <span>Category</span>
                <select
                  defaultValue={project?.category_id ?? ""}
                  name="category_id"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select defaultValue={project?.status ?? "draft"} name="status">
                  <option value="draft">Draft</option>
                  <option value="review">In review</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
              <Field
                error={fieldError("technologies")}
                label="Technologies (comma separated)"
                name="technologies"
                defaultValue={project?.technologies.join(", ")}
              />
            </div>
            <TextField
              error={fieldError("summary")}
              label="Summary"
              name="summary"
              required
              defaultValue={project?.summary}
            />
            <TextField
              error={fieldError("content")}
              label="Content"
              name="content"
              defaultValue={contentText(project)}
            />
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>Client</legend>
            <div className={styles.formGrid}>
              <Field
                label="Client name"
                name="client_name"
                defaultValue={project?.client_name ?? ""}
              />
              <Field
                label="Client industry"
                name="client_industry"
                defaultValue={project?.client_industry ?? ""}
              />
              <Field
                label="Client location"
                name="client_location"
                defaultValue={project?.client_location ?? ""}
              />
            </div>
            <label className={styles.checkbox}>
              <input
                defaultChecked={project?.is_confidential}
                name="is_confidential"
                type="checkbox"
              />
              <span>Keep client identity confidential</span>
            </label>
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>Links</legend>
            <div className={styles.formGrid}>
              <Field
                label="Live project URL"
                name="live_url"
                type="url"
                defaultValue={project?.live_url ?? ""}
              />
              <Field
                label="GitHub repository URL"
                name="github_url"
                type="url"
                defaultValue={project?.github_url ?? ""}
              />
              <Field
                label="Case-study URL"
                name="case_study_url"
                type="url"
                defaultValue={project?.case_study_url ?? ""}
              />
              <Field
                label="Demo / video URL"
                name="demo_video_url"
                type="url"
                defaultValue={project?.demo_video_url ?? ""}
              />
            </div>
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>Media Library</legend>
            <div className={styles.formGrid}>
              <MediaSelect
                label="Featured image"
                media={media}
                name="featured_media_id"
                value={project?.featured_media_id}
              />
              <MediaSelect
                label="Hero image"
                media={media}
                name="hero_media_id"
                value={project?.hero_media_id}
              />
              <MediaSelect
                label="OpenGraph image"
                media={media}
                name="open_graph_media_id"
                value={project?.open_graph_media_id}
              />
            </div>
            <div className={styles.formGrid}>
              {(
                [
                  "gallery",
                  "screenshot",
                  "mobile",
                  "desktop",
                  "before",
                  "after",
                ] as const
              ).map((role) => (
                <MediaMultiSelect
                  key={role}
                  label={`${role[0]!.toUpperCase()}${role.slice(1)} images`}
                  media={media}
                  name={`media_${role}`}
                  values={mediaLinks
                    .filter((link) => link.media_role === role)
                    .map((link) => link.media_id)}
                />
              ))}
            </div>
            <small>
              Use Ctrl/Cmd to select multiple published Cloudinary assets.
              Select an asset in only one collection.
            </small>
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>Project story</legend>
            <TextField
              label="Client challenge"
              name="client_challenge"
              defaultValue={
                project?.client_challenge ?? project?.challenge ?? ""
              }
            />
            <TextField
              label="Our solution"
              name="our_solution"
              defaultValue={project?.our_solution ?? project?.solution ?? ""}
            />
            <TextField
              label="Development approach / process"
              name="development_process"
              defaultValue={project?.development_process ?? ""}
            />
            <TextField
              label="Security considerations"
              name="security_considerations"
              defaultValue={project?.security_considerations ?? ""}
            />
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>Features, technologies, and services</legend>
            <TextField
              label="Key features (one per line)"
              name="key_features"
              defaultValue={project?.key_features.join("\n")}
            />
            <TextField
              label="Technical highlights (one per line)"
              name="technical_highlights"
              defaultValue={project?.technical_highlights.join("\n")}
            />
            <TextField
              label="Integrations (one per line)"
              name="integrations"
              defaultValue={project?.integrations.join("\n")}
            />
            <TextField
              label="Services delivered (one per line)"
              name="services_delivered"
              defaultValue={project?.services_delivered.join("\n")}
            />
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>Results</legend>
            <TextField
              label="Metrics — Label | Value | Description"
              name="result_metrics"
              defaultValue={metricsText(project)}
            />
            <small>
              Leave empty when results are unavailable or confidential.
            </small>
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>Timeline</legend>
            <div className={styles.formGrid}>
              <Field
                label="Start date"
                name="start_date"
                type="date"
                defaultValue={project?.start_date ?? ""}
              />
              <Field
                label="Completion date"
                name="completion_date"
                type="date"
                defaultValue={project?.completion_date ?? ""}
              />
              <Field
                label="Duration"
                name="duration"
                defaultValue={project?.duration ?? ""}
              />
            </div>
          </fieldset>

          <fieldset className={styles.editorSection}>
            <legend>SEO</legend>
            <div className={styles.formGrid}>
              <Field
                error={fieldError("meta_title")}
                label="SEO title"
                name="meta_title"
                defaultValue={project?.meta_title ?? ""}
              />
              <Field
                error={fieldError("meta_description")}
                label="SEO description"
                name="meta_description"
                defaultValue={project?.meta_description ?? ""}
              />
              <Field
                label="Canonical URL"
                name="canonical_url"
                type="url"
                defaultValue={project?.canonical_url ?? ""}
              />
            </div>
          </fieldset>
          <label className={styles.checkbox}>
            <input
              defaultChecked={project?.is_featured}
              name="is_featured"
              type="checkbox"
            />
            <span>Feature this project</span>
          </label>
          <div
            aria-live="polite"
            className={
              state.status === "error" ? styles.formError : styles.formMessage
            }
          >
            {state.message}
            {dirty && !state.message ? "Unsaved changes" : null}
          </div>
          <DialogFooter>
            <Button disabled={pending} type="submit">
              {pending
                ? "Saving…"
                : mode === "create"
                  ? "Create project"
                  : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  defaultValue,
  error,
  label,
  name,
  required = false,
  type = "text",
}: {
  readonly defaultValue?: string;
  readonly error?: string;
  readonly label: string;
  readonly name: string;
  readonly required?: boolean;
  readonly type?: "date" | "text" | "url";
}) {
  const errorId = `${name}-error`;
  return (
    <label>
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        defaultValue={defaultValue}
        name={name}
        required={required}
        type={type}
      />
      {error ? <small id={errorId}>{error}</small> : null}
    </label>
  );
}

function MediaSelect({
  label,
  media,
  name,
  value,
}: {
  readonly label: string;
  readonly media: readonly MediaLibraryRow[];
  readonly name: string;
  readonly value?: string | null;
}) {
  return (
    <label>
      <span>{label}</span>
      <select defaultValue={value ?? ""} name={name}>
        <option value="">No image selected</option>
        {media.map((item) => (
          <option key={item.id} value={item.id}>
            {item.file_name}
          </option>
        ))}
      </select>
    </label>
  );
}

function MediaMultiSelect({
  label,
  media,
  name,
  values,
}: {
  readonly label: string;
  readonly media: readonly MediaLibraryRow[];
  readonly name: string;
  readonly values: readonly string[];
}) {
  return (
    <label>
      <span>{label}</span>
      <select defaultValue={[...values]} multiple name={name} size={5}>
        {media.map((item) => (
          <option key={item.id} value={item.id}>
            {item.file_name}
          </option>
        ))}
      </select>
    </label>
  );
}
function TextField({
  defaultValue,
  error,
  label,
  name,
  required = false,
}: {
  readonly defaultValue?: string;
  readonly error?: string;
  readonly label: string;
  readonly name: string;
  readonly required?: boolean;
}) {
  const errorId = `${name}-error`;
  return (
    <label>
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      <textarea
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        defaultValue={defaultValue}
        name={name}
        required={required}
        rows={4}
      />
      {error ? <small id={errorId}>{error}</small> : null}
    </label>
  );
}

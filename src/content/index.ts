import * as v from "valibot";
import {
  type ArtifactFrontmatter,
  type ExperienceFrontmatter,
  experienceSchema,
  type GlossaryFrontmatter,
  type ToolFrontmatter,
  toolSchema,
} from "~/content/schema";

export function slugFromPath(path: string): string {
  const file = path.split("/").pop();
  if (!file) {
    throw new Error(`Cannot derive a slug from content path: ${path}`);
  }
  return file.replace(/\.mdx$/, "");
}

export function parseFrontmatter<TSchema extends v.GenericSchema>(
  schema: TSchema,
  path: string,
  data: unknown,
): v.InferOutput<TSchema> {
  const result = v.safeParse(schema, data);
  if (!result.success) {
    const issue = result.issues[0];
    const field = issue.path?.map((p) => String(p.key)).join(".") || "(root)";
    throw new Error(
      `Invalid frontmatter in ${path}: field "${field}" — ${issue.message}`,
    );
  }
  return result.output;
}

export type Artifact = ArtifactFrontmatter & { slug: string };

export type ExperienceEntry = ExperienceFrontmatter & { slug: string };

const experienceFrontmatter = import.meta.glob("/content/experience/*.mdx", {
  eager: true,
  import: "frontmatter",
});

export const experience: ExperienceEntry[] = Object.entries(
  experienceFrontmatter,
)
  .map(([path, frontmatter]) => ({
    ...parseFrontmatter(experienceSchema, path, frontmatter),
    slug: slugFromPath(path),
  }))
  .sort((a, b) => (a.startDate < b.startDate ? 1 : -1));

const experienceModules = import.meta.glob("/content/experience/*.mdx", {
  eager: true,
});

export const experienceBodies: Record<string, React.ComponentType> =
  Object.fromEntries(
    Object.entries(experienceModules).map(([path, mod]) => [
      slugFromPath(path),
      (mod as { default: React.ComponentType }).default,
    ]),
  );

export type ToolEntry = ToolFrontmatter & { slug: string };

const toolFrontmatter = import.meta.glob("/content/tools/*.mdx", {
  eager: true,
  import: "frontmatter",
});

export const tools: ToolEntry[] = Object.keys(toolFrontmatter)
  .sort()
  .map((path) => ({
    ...parseFrontmatter(toolSchema, path, toolFrontmatter[path]),
    slug: slugFromPath(path),
  }));

export type GlossaryTerm = GlossaryFrontmatter & { slug: string };

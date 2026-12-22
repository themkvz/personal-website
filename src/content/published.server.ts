import {
  type Artifact,
  type GlossaryTerm,
  parseFrontmatter,
  slugFromPath,
} from "~/content";
import { assertRelated } from "~/content/related";
import { artifactSchema, glossarySchema } from "~/content/schema";
import { type Lane, LANES } from "~/lib/lanes";

// Server-only: the globs include drafts, which are filtered at runtime, so a
// client import would ship draft titles and summaries to the browser.

const artifactFrontmatter = import.meta.glob("/content/workbench/*.mdx", {
  eager: true,
  import: "frontmatter",
});

const allArtifacts: Artifact[] = Object.entries(artifactFrontmatter).map(
  ([path, frontmatter]) => ({
    ...parseFrontmatter(artifactSchema, path, frontmatter),
    slug: slugFromPath(path),
  }),
);

export const artifacts: Artifact[] = allArtifacts
  .filter((artifact) => (import.meta.env.PROD ? !artifact.draft : true))
  .sort((a, b) => {
    if (a.publishedAt !== b.publishedAt) {
      return a.publishedAt < b.publishedAt ? 1 : -1;
    }
    return a.slug < b.slug ? -1 : 1;
  });

assertRelated(artifacts);

export function artifactsByLane(lane: Lane): Artifact[] {
  return artifacts.filter((artifact) => artifact.lane === lane);
}

export function groupArtifactsByLane(): Record<Lane, Artifact[]> {
  return Object.fromEntries(
    LANES.map((lane) => [lane, artifactsByLane(lane)]),
  ) as Record<Lane, Artifact[]>;
}

const glossaryFrontmatter = import.meta.glob("/content/glossary/*.mdx", {
  eager: true,
  import: "frontmatter",
});

const allTerms: GlossaryTerm[] = Object.entries(glossaryFrontmatter).map(
  ([path, frontmatter]) => ({
    ...parseFrontmatter(glossarySchema, path, frontmatter),
    slug: slugFromPath(path),
  }),
);

export const terms: GlossaryTerm[] = allTerms
  .filter((term) => (import.meta.env.PROD ? !term.draft : true))
  .sort((a, b) => {
    const byTerm = a.term.localeCompare(b.term, undefined, {
      sensitivity: "base",
    });
    if (byTerm !== 0) return byTerm;
    return a.slug < b.slug ? -1 : 1;
  });

export const termSlugs = new Set(terms.map((term) => term.slug));
for (const term of terms) {
  for (const slug of term.related ?? []) {
    if (!termSlugs.has(slug)) {
      throw new Error(
        `Invalid frontmatter in /content/glossary/${term.slug}.mdx: field "related" — unknown term "${slug}"`,
      );
    }
  }
}

import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    order: z.number(),
    file: z.string(),
    title: z.string(),
    tag: z.string(),
    frog: z.enum(["teal", "pink", "blue", "red"]),
    thumb: z.enum(["intake", "board"]),
    summary: z.string(),
    specs: z.array(z.object({ label: z.string(), value: z.string() })),
    problem: z.string(),
    did: z.string(),
    result: z.string(),
    visual: z.enum(["intake-flow", "tool-screens", "none"]).default("none"),
  }),
});

export const collections = { projects };

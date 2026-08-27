import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import type { PluggableList } from "unified";

const SAFE_MARKDOWN_SCHEMA = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "hide", "quiz", "info", "tip"],
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), "target", "rel"],
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      "width",
      "height",
      "loading",
      "decoding",
      "center",
      "credit",
      "className",
    ],
    hide: [],
    quiz: ["id"],
    info: [],
    tip: [],
  },
  protocols: {
    ...defaultSchema.protocols,
    href: ["http", "https", "mailto", "tel"],
    src: ["http", "https"],
  },
};

// Parse trusted subset of inline HTML, then sanitize before rendering.
export const safeRawMarkdownRehypePlugins: PluggableList = [rehypeRaw, [rehypeSanitize, SAFE_MARKDOWN_SCHEMA]];

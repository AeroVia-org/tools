import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Sanitizes a string to create a URL-friendly slug.
 * - Converts to lowercase
 * - Removes special characters (keeps only letters, numbers, spaces, and hyphens)
 * - Converts spaces to hyphens
 * - Collapses multiple consecutive hyphens into a single hyphen
 * - Trims leading/trailing whitespace
 */
export function getSanitizedSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

import { z } from "zod";

export const websiteSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, "Website name is required")
    .max(100, "Website name cannot exceed 100 characters"),

  domain: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Domain is required")
    .max(253, "Domain is too long")
    .pipe(z.hostname("Enter a valid domain"))
    .refine(domain => domain.includes(".") && !domain.endsWith("."), "Enter a domain like example.com"),
});
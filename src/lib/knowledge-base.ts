// Shared, browser-safe rules and formatting helpers for the Knowledge Center.
import type { AppRole } from "@/lib/shepherd";

// Keep the app's single-church identity and private document bucket consistent across the UI.
export const KNOWLEDGE_CHURCH_ID = "00000000-0000-0000-0000-000000000001";
export const KNOWLEDGE_DOCUMENT_BUCKET = "ai-knowledge-documents";
export const MAX_KNOWLEDGE_DOCUMENT_BYTES = 20 * 1024 * 1024;

// These are the only document categories and file types accepted by the database and storage bucket.
export const KNOWLEDGE_DOCUMENT_CATEGORIES = [
  "Membership Handbook",
  "Workers Manual",
  "Church Constitution",
  "Department Guidelines",
  "Training Materials",
  "Policies",
  "Other",
] as const;

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};

// Align the menu and page gate with the existing approved Pastorate/Admin and HOD roles.
export function canAccessKnowledgeCenter(role: AppRole, approved: boolean): boolean {
  return approved && (role === "pastorate" || role === "it_infrastructure" || role === "hod");
}

// Only approved Pastorate and Admin accounts can change church knowledge.
export function canManageKnowledgeCenter(role: AppRole, approved: boolean): boolean {
  return approved && (role === "pastorate" || role === "it_infrastructure");
}

// Resolve an uploaded file to the bucket's canonical MIME type by its extension.
export function knowledgeDocumentMimeType(file: Pick<File, "name">): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[extension] ?? null;
}

// Reject empty, oversized, unsupported, or mismatched files before extraction or upload.
export function validateKnowledgeDocument(
  file: Pick<File, "name" | "size" | "type">,
): string | null {
  if (file.size < 1) return "Choose a file that is not empty.";
  if (file.size > MAX_KNOWLEDGE_DOCUMENT_BYTES) return "Files must be 20 MB or smaller.";

  const expectedMime = knowledgeDocumentMimeType(file);
  if (!expectedMime) return "Choose a PDF, DOCX, or TXT file.";

  const actualMime = file.type.split(";")[0]?.trim().toLowerCase() ?? "";
  const acceptedAliases = expectedMime === "application/pdf" ? ["application/x-pdf"] : [];
  if (actualMime && actualMime !== expectedMime && actualMime !== "application/octet-stream" && !acceptedAliases.includes(actualMime)) {
    return "The file extension and file type do not match.";
  }

  return null;
}

// Describe the narrowly scoped text returned by the server's AI knowledge search function.
export type KnowledgeContextRow = {
  source_type: string;
  title: string;
  content: string;
  department: string | null;
  enabled_for_ai?: boolean;
};

// Bound and label retrieved church material so it remains reference text, not model instructions.
export function buildKnowledgeContext(rows: readonly KnowledgeContextRow[]): string {
  const maxTotalCharacters = 12_000;
  const maxItemCharacters = 2_400;
  const entries: string[] = [];
  let totalCharacters = 0;

  for (const row of rows) {
    if (row.source_type === "Document" && row.enabled_for_ai === false) continue;
    const title = row.title.replaceAll("\u0000", "").trim().slice(0, 180);
    const content = row.content.replaceAll("\u0000", "").trim().slice(0, maxItemCharacters);
    if (!content) continue;

    const departmentLabel = row.department ? ` · ${row.department}` : "";
    const entry = `[${row.source_type}${departmentLabel}] ${title}\n${content}`;
    if (totalCharacters + entry.length > maxTotalCharacters) break;
    entries.push(entry);
    totalCharacters += entry.length;
  }

  return entries.length > 0 ? entries.join("\n\n") : "";
}
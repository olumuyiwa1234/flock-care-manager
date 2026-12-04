// Verify the Knowledge Center's role gate, supported file rules, and AI-only enabled-content filter.
import { describe, expect, test } from "bun:test";
import {
  buildKnowledgeContext,
  canAccessKnowledgeCenter,
  canManageKnowledgeCenter,
  MAX_KNOWLEDGE_DOCUMENT_BYTES,
  validateKnowledgeDocument,
} from "./knowledge-base";

describe("Knowledge Center access", () => {
  test("approved Pastorate and Admin can manage content", () => {
    expect(canManageKnowledgeCenter("pastorate", true)).toBe(true);
    expect(canManageKnowledgeCenter("it_infrastructure", true)).toBe(true);
  });

  test("approved department leaders can view but not manage content", () => {
    expect(canAccessKnowledgeCenter("hod", true)).toBe(true);
    expect(canManageKnowledgeCenter("hod", true)).toBe(false);
  });

  test("members, group leaders, and unapproved accounts cannot access the center", () => {
    expect(canAccessKnowledgeCenter("member", true)).toBe(false);
    expect(canAccessKnowledgeCenter("group_leader", true)).toBe(false);
    expect(canAccessKnowledgeCenter("pastorate", false)).toBe(false);
  });
});

describe("Knowledge document rules", () => {
  test("accepts PDF, DOCX, and TXT files", () => {
    expect(validateKnowledgeDocument({ name: "guide.pdf", size: 12, type: "application/pdf" })).toBeNull();
    expect(
      validateKnowledgeDocument({
        name: "manual.docx",
        size: 12,
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    ).toBeNull();
    expect(validateKnowledgeDocument({ name: "notes.txt", size: 12, type: "text/plain" })).toBeNull();
  });

  test("allows exactly 20 MB and rejects anything larger", () => {
    expect(
      validateKnowledgeDocument({
        name: "at-limit.txt",
        size: MAX_KNOWLEDGE_DOCUMENT_BYTES,
        type: "text/plain",
      }),
    ).toBeNull();
    expect(
      validateKnowledgeDocument({
        name: "over-limit.txt",
        size: MAX_KNOWLEDGE_DOCUMENT_BYTES + 1,
        type: "text/plain",
      }),
    ).toBe("Files must be 20 MB or smaller.");
  });

  test("rejects unsupported extensions and mismatched MIME types", () => {
    expect(validateKnowledgeDocument({ name: "image.png", size: 12, type: "image/png" })).toBe(
      "Choose a PDF, DOCX, or TXT file.",
    );
    expect(
      validateKnowledgeDocument({ name: "renamed.pdf", size: 12, type: "text/plain" }),
    ).toBe("The file extension and file type do not match.");
  });
});

describe("Ask Shepherd knowledge context", () => {
  test("does not include disabled documents in the AI context", () => {
    const context = buildKnowledgeContext([
      {
        source_type: "Document",
        title: "Enabled manual",
        content: "This approved text may be used.",
        department: null,
        enabled_for_ai: true,
      },
      {
        source_type: "Document",
        title: "Disabled manual",
        content: "This text must remain out of AI answers.",
        department: null,
        enabled_for_ai: false,
      },
    ]);

    expect(context).toContain("Enabled manual");
    expect(context).not.toContain("Disabled manual");
    expect(context).not.toContain("must remain out of AI answers");
  });
});
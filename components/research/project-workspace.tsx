"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  addResearchFinding,
  addResearchQuestion,
  createSource,
  deleteResearchFinding,
  deleteResearchNote,
  deleteResearchProject,
  deleteResearchQuestion,
  deleteSource,
  upsertResearchNote,
  updateResearchProject,
} from "@/lib/actions/research";
import { AttachmentsPanel } from "@/components/shared/attachments-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const STATUSES = [
  "IDEA",
  "PLANNED",
  "RESEARCHING",
  "ANALYSIS",
  "DRAFTING",
  "COMPLETED",
] as const;

const SOURCE_TYPES = [
  "PRIMARY_SOURCE",
  "ACADEMIC_PUBLICATION",
  "SCHOLARLY_INTERPRETATION",
  "HISTORICAL_EVIDENCE",
  "SECONDARY_SOURCE",
  "UNVERIFIED_CLAIM",
] as const;

type ProjectWorkspaceProps = {
  project: {
    id: string;
    title: string;
    mainQuestion: string;
    objectives: string | null;
    methodology: string | null;
    status: (typeof STATUSES)[number];
    questions: Array<{ id: string; question: string }>;
    findings: Array<{
      id: string;
      content: string;
      category: string | null;
      verificationStatus: string;
    }>;
    notes: Array<{
      id: string;
      title: string;
      tags: string[];
    }>;
    sources: Array<{
      id: string;
      title: string;
      author: string | null;
      sourceType: string;
      verificationStatus: string;
      url: string | null;
    }>;
  };
  attachments: Array<{
    id: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }>;
};

export function ProjectWorkspace({ project, attachments }: ProjectWorkspaceProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(project.title);
  const [mainQuestion, setMainQuestion] = useState(project.mainQuestion);
  const [objectives, setObjectives] = useState(project.objectives ?? "");
  const [methodology, setMethodology] = useState(project.methodology ?? "");
  const [status, setStatus] = useState(project.status);

  function saveProject() {
    startTransition(async () => {
      const result = await updateResearchProject(project.id, {
        title,
        mainQuestion,
        objectives,
        methodology,
        status,
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Project saved");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-none">
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">Project details</CardTitle>
          <div className="flex gap-2">
            <Button type="button" onClick={saveProject} disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() => {
                if (!window.confirm(`Delete project “${project.title}”?`)) return;
                startTransition(async () => {
                  const result = await deleteResearchProject(project.id);
                  if (!result.ok) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Project deleted");
                  router.push("/research");
                });
              }}
            >
              Delete
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={status === value ? "default" : "outline"}
                onClick={() => setStatus(value)}
              >
                {value}
              </Button>
            ))}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="mainQuestion">Main question</Label>
            <textarea
              id="mainQuestion"
              value={mainQuestion}
              onChange={(e) => setMainQuestion(e.target.value)}
              className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="objectives">Objectives</Label>
              <textarea
                id="objectives"
                value={objectives}
                onChange={(e) => setObjectives(e.target.value)}
                className="min-h-28 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="methodology">Methodology</Label>
              <textarea
                id="methodology"
                value={methodology}
                onChange={(e) => setMethodology(e.target.value)}
                className="min-h-28 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Subquestions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const question = String(new FormData(form).get("question") ?? "");
                startTransition(async () => {
                  const result = await addResearchQuestion({
                    projectId: project.id,
                    question,
                  });
                  if (!result.ok) {
                    toast.error(result.error);
                    return;
                  }
                  form.reset();
                  router.refresh();
                });
              }}
            >
              <Input name="question" placeholder="Add a subquestion" required />
              <Button type="submit" disabled={pending}>
                Add
              </Button>
            </form>
            <ul className="space-y-2">
              {project.questions.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm"
                >
                  <span>{item.question}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      startTransition(async () => {
                        await deleteResearchQuestion(item.id);
                        router.refresh();
                      });
                    }}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Findings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <form
              className="space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                startTransition(async () => {
                  const result = await addResearchFinding({
                    projectId: project.id,
                    content: String(formData.get("content") ?? ""),
                    category: String(formData.get("category") ?? ""),
                    verificationStatus: String(
                      formData.get("verificationStatus") ?? "UNVERIFIED",
                    ),
                  });
                  if (!result.ok) {
                    toast.error(result.error);
                    return;
                  }
                  event.currentTarget.reset();
                  router.refresh();
                });
              }}
            >
              <textarea
                name="content"
                required
                placeholder="Finding"
                className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input name="category" placeholder="Category" />
                <select
                  name="verificationStatus"
                  defaultValue="UNVERIFIED"
                  className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {["UNVERIFIED", "VERIFIED", "DISPUTED", "REJECTED"].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit" disabled={pending}>
                Add finding
              </Button>
            </form>
            <ul className="space-y-2">
              {project.findings.map((item) => (
                <li key={item.id} className="rounded-xl border border-border px-3 py-2 text-sm">
                  <div className="mb-1 flex flex-wrap gap-2">
                    <Badge variant="outline">{item.verificationStatus}</Badge>
                    {item.category ? <Badge variant="secondary">{item.category}</Badge> : null}
                  </div>
                  <p>{item.content}</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="mt-1"
                    onClick={() => {
                      startTransition(async () => {
                        await deleteResearchFinding(item.id);
                        router.refresh();
                      });
                    }}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Project notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              startTransition(async () => {
                const result = await upsertResearchNote({
                  projectId: project.id,
                  title: String(formData.get("title") ?? ""),
                  tags: String(formData.get("tags") ?? ""),
                  content: {
                    type: "doc",
                    content: [{ type: "paragraph" }],
                  },
                });
                if (!result.ok) {
                  toast.error(result.error);
                  return;
                }
                event.currentTarget.reset();
                toast.success("Note added");
                router.refresh();
              });
            }}
          >
            <Input name="title" required placeholder="Note title" />
            <Input name="tags" placeholder="Tags" />
            <Button type="submit" disabled={pending}>
              Add note
            </Button>
          </form>
          <ul className="space-y-2">
            {project.notes.map((note) => (
              <li
                key={note.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium">{note.title}</p>
                  {note.tags.length > 0 ? (
                    <p className="text-xs text-muted-foreground">{note.tags.join(", ")}</p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    startTransition(async () => {
                      await deleteResearchNote(note.id);
                      router.refresh();
                    });
                  }}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Sources / bibliography</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            className="grid gap-2 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              startTransition(async () => {
                const result = await createSource({
                  title: String(formData.get("title") ?? ""),
                  author: String(formData.get("author") ?? ""),
                  url: String(formData.get("url") ?? ""),
                  sourceType: String(formData.get("sourceType") ?? "SECONDARY_SOURCE"),
                  verificationStatus: String(
                    formData.get("verificationStatus") ?? "UNVERIFIED",
                  ),
                  researchProjectId: project.id,
                  notes: String(formData.get("notes") ?? ""),
                });
                if (!result.ok) {
                  toast.error(result.error);
                  return;
                }
                event.currentTarget.reset();
                toast.success("Source added");
                router.refresh();
              });
            }}
          >
            <Input name="title" required placeholder="Title" className="md:col-span-2" />
            <Input name="author" placeholder="Author" />
            <Input name="url" placeholder="URL" />
            <select
              name="sourceType"
              defaultValue="SECONDARY_SOURCE"
              className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
            >
              {SOURCE_TYPES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <select
              name="verificationStatus"
              defaultValue="UNVERIFIED"
              className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
            >
              {["UNVERIFIED", "VERIFIED", "DISPUTED", "REJECTED"].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <Input name="notes" placeholder="Notes" className="md:col-span-2" />
            <Button type="submit" disabled={pending} className="md:col-span-2 sm:w-fit">
              Add source
            </Button>
          </form>

          <ul className="space-y-2">
            {project.sources.map((source) => (
              <li
                key={source.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium">{source.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {[source.author, source.sourceType, source.verificationStatus]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {source.url ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      {source.url}
                    </a>
                  ) : null}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    startTransition(async () => {
                      await deleteSource(source.id);
                      router.refresh();
                    });
                  }}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Attachments</CardTitle>
        </CardHeader>
        <CardContent>
          <AttachmentsPanel
            entityType="RESEARCH_PROJECT"
            entityId={project.id}
            items={attachments}
          />
        </CardContent>
      </Card>
    </div>
  );
}

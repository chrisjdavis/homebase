"use client";
import React, { useState, useEffect } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface DocumentTaskGeneratorClientProps {
  projectId: string;
}

interface ProjectDocument {
  id: string;
  originalName: string;
  filename: string;
  mimeType: string;
  size: number;
  createdAt: string;
  uploadedBy: { id: string; name: string | null; email: string };
}

type Suggestion = {
  title: string;
  description?: string;
  type: "TASK" | "STORY" | string;
};

const DocumentTaskGeneratorClient: React.FC<DocumentTaskGeneratorClientProps> = ({ projectId }) => {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiResults, setAiResults] = useState<Suggestion[] | null>(null);
  const [editableResults, setEditableResults] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  // Fetch documents on mount
  useEffect(() => {
    async function fetchDocs() {
      setError(null);
      try {
        const res = await fetch(`/api/projects/${projectId}/documents`);
        if (!res.ok) throw new Error("Failed to fetch documents");
        const docs: unknown = await res.json();
        setDocuments((docs as ProjectDocument[]).filter((doc) => doc.originalName.endsWith('.md')));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to fetch documents");
      }
    }
    fetchDocs();
  }, [projectId]);

  // When aiResults changes, initialize editableResults
  useEffect(() => {
    if (aiResults && Array.isArray(aiResults)) {
      setEditableResults(aiResults.map((item) => ({ ...item })));
    }
  }, [aiResults]);

  const handleCheckboxChange = (docId: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [...prev, docId]
    );
  };

  const handleContinue = async () => {
    setLoading(true);
    setAiResults(null);
    setError(null);
    try {
      // Fetch content for each selected doc
      const contents = await Promise.all(
        selectedDocIds.map(async (docId) => {
          const res = await fetch(`/api/projects/${projectId}/documents/${docId}`);
          if (!res.ok) throw new Error("Failed to fetch document content");
          const doc: unknown = await res.json();
          const d = doc as ProjectDocument & { content: string };
          return `# ${d.originalName}\n\n${d.content}`;
        })
      );
      const combinedContent = contents.join("\n\n---\n\n");
      // Call the new API route for AI analysis
      const aiRes = await fetch(`/api/projects/${projectId}/ai/generate-tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: combinedContent }),
      });
      if (!aiRes.ok) {
        const err: unknown = await aiRes.json();
        toast.error((err as { error?: string }).error || "AI error");
        setLoading(false);
        return;
      }
      const { result }: { result: string } = await aiRes.json();
      let parsed: Suggestion[];
      try {
        parsed = JSON.parse(result);
      } catch {
        toast.error("AI response was not valid JSON. Please try again or refine your prompt.");
        setLoading(false);
        return;
      }
      setAiResults(parsed);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to analyze documents");
    }
    setLoading(false);
  };

  // Handle field edits
  const handleEdit = (idx: number, field: keyof Suggestion, value: string) => {
    if (!editableResults) return;
    setEditableResults(results =>
      results!.map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      )
    );
  };

  // Remove a suggestion
  const handleRemove = (idx: number) => {
    if (!editableResults) return;
    setEditableResults(results => results!.filter((_, i) => i !== idx));
  };

  const handleBulkCreate = async () => {
    if (!editableResults || editableResults.length === 0) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    let validCount = 0;
    try {
      for (const item of editableResults) {
        // Validation
        const title = (item.title || "").trim();
        const description = (item.description || "").trim();
        let type = (item.type || "TASK").toUpperCase();
        if (type !== "TASK" && type !== "STORY") type = "TASK";
        if (!title || title.length > 100) {
          toast.error(`Skipped: Title required and must be <= 100 chars. (${title.slice(0, 30)}...)`);
          continue;
        }
        if (description.length > 1000) {
          toast.error(`Skipped: Description must be <= 1000 chars. (${title.slice(0, 30)}...)`);
          continue;
        }
        // Send to API
        const res = await fetch(`/api/projects/${projectId}/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            description,
            type,
            priority: "MEDIUM",
            status: "OPEN",
          }),
        });
        if (!res.ok) {
          toast.error(`Failed to create: ${title.slice(0, 30)}...`);
          continue;
        }
        validCount++;
      }
      if (validCount === 0) {
        setError('No valid tasks/stories to create.');
        setLoading(false);
        return;
      }
      setSuccess('All valid tasks/stories created!');
      setEditableResults([]); // Optionally clear the list
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create tasks');
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-2xl font-bold text-green-600 mb-4">{success}</div>
        <Button
          variant="default"
          onClick={() => router.push(`/projects/${projectId}/list`)}
        >
          Go to Tasks
        </Button>
      </div>
    );
  }

  return (
    <>
      <section className="mb-8">
        <h2
          className={[
            !loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0 ? "opacity-50" : "",
            "text-xl font-semibold mb-2 transition-opacity"
          ].join(" ")}
        >
          1. Select Markdown Documents
        </h2>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Select one or more documents to analyze
          </span>
          <button
            type="button"
            className={[
              "text-blue-600 hover:underline text-sm",
              !loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0 ? "opacity-50 pointer-events-none" : ""
            ].join(" ")}
            onClick={() => setSelectedDocIds(documents.map((doc) => doc.id))}
            disabled={!!(loading || documents.length === 0 || (!loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0))}
          >
            Select All
          </button>
        </div>
        <div
          className={
            [!loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0 ? "opacity-50 pointer-events-none" : "", "rounded-md border overflow-x-auto transition-opacity"].join(" ")
          }
        >
          <table className="min-w-full divide-y divide-border bg-card">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">
                  {/* Empty for checkboxes */}
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Name</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Uploaded By</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Size</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-muted-foreground">
                    No markdown documents found for this project.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.id} className="border-t border-border hover:bg-muted/40 transition">
                    <td className="px-4 py-2">
                      <input
                        type="checkbox"
                        checked={selectedDocIds.includes(doc.id)}
                        onChange={() => handleCheckboxChange(doc.id)}
                        disabled={loading}
                      />
                    </td>
                    <td className="px-4 py-2 font-medium">{doc.originalName}</td>
                    <td className="px-4 py-2 text-sm">
                      {doc.uploadedBy?.name || doc.uploadedBy?.email}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      {(doc.size / 1024).toFixed(1)} KB
                    </td>
                    <td className="px-4 py-2 text-sm">
                      {format(new Date(doc.createdAt), "yyyy-MM-dd HH:mm")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex justify-end">
          <Button
            variant="default"
            disabled={!!(selectedDocIds.length === 0 || loading || (!loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0))}
            className={!loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0 ? "opacity-50 pointer-events-none" : ""}
            onClick={handleContinue}
            type="button"
          >
            {loading ? "Analyzing..." : "Continue"}
          </Button>
        </div>
      </section>
      {/* Step 2: Analyzing message */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
          <span className="text-xl font-semibold text-primary">Analyzing...</span>
        </div>
      )}
      {/* Step 3: Review AI suggestions */}
      {!loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">3. Review & Edit Suggestions</h2>
          <div className="space-y-4">
            <ul className="space-y-4">
              {editableResults.map((item, idx) => (
                <li key={idx} className="border border-border bg-card/80 rounded-lg p-5 group transition-shadow hover:shadow-lg flex flex-col gap-2 relative">
                  <button
                    type="button"
                    className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                    onClick={() => handleRemove(idx)}
                    aria-label="Remove suggestion"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="mb-2">
                    <label className="block text-xs font-medium mb-1">Title</label>
                    <input
                      type="text"
                      className="w-full rounded border px-2 py-1 text-base bg-background"
                      value={item.title}
                      onChange={e => handleEdit(idx, "title", e.target.value)}
                    />
                  </div>
                  <div className="mb-2">
                    <label className="block text-xs font-medium mb-1">Description</label>
                    <textarea
                      className="w-full rounded border px-2 py-1 text-base bg-background"
                      value={item.description}
                      rows={2}
                      onChange={e => handleEdit(idx, "description", e.target.value)}
                    />
                  </div>
                  <div className="mb-2">
                    <label className="block text-xs font-medium mb-1">Type</label>
                    <select
                      className="rounded border px-2 py-1 text-base bg-background"
                      value={item.type}
                      onChange={e => handleEdit(idx, "type", e.target.value)}
                    >
                      <option value="task">Task</option>
                      <option value="story">Story</option>
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {/* Step 4: Bulk create */}
      {!loading && editableResults && Array.isArray(editableResults) && editableResults.length > 0 && (
        <div className="mt-6 flex flex-col items-end space-y-2">
          {success && <div className="text-green-600 font-medium mb-2">{success}</div>}
          {error && <div className="text-red-500 font-medium mb-2">{error}</div>}
          <Button
            variant="default"
            disabled={!editableResults?.length || loading}
            onClick={handleBulkCreate}
            type="button"
          >
            {loading ? "Creating..." : "Create Tasks/Stories"}
          </Button>
        </div>
      )}
    </>
  );
};

export default DocumentTaskGeneratorClient; 
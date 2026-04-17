"use client";

import { useState } from "react";
import { updatePost } from "@/actions/posts";
import { ScoreBadge } from "@/components/roast/score-badge";
import { SEVERITIES, SITE_TYPES } from "@/lib/constants";

interface EditPostFormProps {
  post: {
    id: string;
    siteName: string;
    siteUrl: string;
    score: number;
    severity: string;
    siteType: string;
    overallSummary: string;
    pros: string[];
    cons: string[];
    suggestions: string[];
  };
  sections: Array<{
    id: string;
    name: string;
    score: number | null;
    content: string;
  }>;
}

export function EditPostForm({ post, sections }: EditPostFormProps) {
  const [siteName, setSiteName] = useState(post.siteName);
  const [score, setScore] = useState(post.score);
  const [severity, setSeverity] = useState(post.severity);
  const [siteType, setSiteType] = useState(post.siteType);
  const [overallSummary, setOverallSummary] = useState(post.overallSummary);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<
    { type: "success" | "error"; message: string } | null
  >(null);

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const result = await updatePost(post.id, {
        siteName,
        score,
        severity,
        siteType,
        overallSummary,
      });
      if (result.success) {
        setFeedback({ type: "success", message: "Saved successfully" });
      } else {
        setFeedback({
          type: "error",
          message: result.error ?? "Failed to save",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to save",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-4 mb-6">
          <ScoreBadge score={score} size="md" />
          <div className="text-sm text-muted-foreground font-mono">
            {post.siteUrl}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="siteName"
              className="block text-sm font-medium mb-1"
            >
              Site Name
            </label>
            <input
              id="siteName"
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="score"
                className="block text-sm font-medium mb-1"
              >
                Score (0-100)
              </label>
              <input
                id="score"
                type="number"
                min={0}
                max={100}
                value={score}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setScore(Number.isFinite(parsed) ? parsed : 0);
                }}
                className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label
                htmlFor="severity"
                className="block text-sm font-medium mb-1"
              >
                Severity
              </label>
              <select
                id="severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="siteType"
                className="block text-sm font-medium mb-1"
              >
                Site Type
              </label>
              <select
                id="siteType"
                value={siteType}
                onChange={(e) => setSiteType(e.target.value)}
                className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {SITE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="overallSummary"
              className="block text-sm font-medium mb-1"
            >
              Overall Summary
            </label>
            <textarea
              id="overallSummary"
              value={overallSummary}
              onChange={(e) => setOverallSummary(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            {feedback && (
              <span
                role="status"
                className={`text-sm ${
                  feedback.type === "success"
                    ? "text-green-400"
                    : "text-destructive"
                }`}
              >
                {feedback.message}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium mb-1 text-green-400">Pros</h3>
            <ul className="text-xs text-muted-foreground space-y-1">
              {post.pros.map((p, i) => (
                <li key={`pro-${i}`}>+ {p}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium mb-1 text-destructive">Cons</h3>
            <ul className="text-xs text-muted-foreground space-y-1">
              {post.cons.map((c, i) => (
                <li key={`con-${i}`}>- {c}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-sm font-medium mb-1">Suggestions</h3>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            {post.suggestions.map((s, i) => (
              <li key={`sug-${i}`}>{s}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">
          Sections ({sections.length})
        </h2>
        <div className="space-y-4">
          {sections.map((section) => (
            <div
              key={section.id}
              className="border border-border rounded-md p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium">{section.name}</span>
                {section.score != null && (
                  <ScoreBadge score={section.score} size="sm" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">{section.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

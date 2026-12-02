import { useState, type ChangeEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { parseAttendeeCsv, generateCsvDownload } from "@/utils/csv";
import { batchCreatePasses } from "@/services/attendees.service";
import { queryKeys } from "@/lib/query-client";
import { DEFAULT_TIERS } from "@/constants/tiers";
import { useToastStore } from "@/stores/toastStore";
import type { ParsedCsvResult } from "@/types/application.types";

interface CsvImportPanelProps {
  eventId: string;
}

export function CsvImportPanel({ eventId }: CsvImportPanelProps) {
  const qc = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [rawText, setRawText] = useState("");
  const [defaultTier, setDefaultTier] = useState("Standard");
  const [parsed, setParsed] = useState<ParsedCsvResult | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  // Single attendee quick add
  const [singleName, setSingleName] = useState("");
  const [singleContact, setSingleContact] = useState("");
  const [singleTier, setSingleTier] = useState("Standard");

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawText(text);
    setParsed(parseAttendeeCsv(text, defaultTier));
  };

  const handleParseText = (text: string) => {
    setRawText(text);
    if (text.trim()) {
      setParsed(parseAttendeeCsv(text, defaultTier));
    } else {
      setParsed(null);
    }
  };

  const importMutation = useMutation({
    mutationFn: async () => {
      if (!parsed || !parsed.validRows.length) return { inserted: [], failedBatches: 0 };
      return batchCreatePasses(eventId, parsed.validRows, (done, total) => {
        setProgress({ done, total });
      });
    },
    onSuccess: (res) => {
      setProgress(null);
      void qc.invalidateQueries({ queryKey: queryKeys.events.passes(eventId) });
      void qc.invalidateQueries({ queryKey: queryKeys.events.all });
      addToast(
        `Imported ${res.inserted.length} passes${
          res.failedBatches ? ` (${res.failedBatches} batches failed)` : ""
        }`,
        res.failedBatches ? "warning" : "success"
      );
      setRawText("");
      setParsed(null);
    },
    onError: (err) => {
      setProgress(null);
      addToast(err instanceof Error ? err.message : "Import failed", "error");
    }
  });

  const singleMutation = useMutation({
    mutationFn: () =>
      batchCreatePasses(eventId, [
        { name: singleName, contact: singleContact, tier: singleTier }
      ]),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.events.passes(eventId) });
      void qc.invalidateQueries({ queryKey: queryKeys.events.all });
      addToast("Attendee pass generated", "success");
      setSingleName("");
      setSingleContact("");
    },
    onError: (err) => {
      addToast(err instanceof Error ? err.message : "Failed to add attendee", "error");
    }
  });

  const downloadErrors = () => {
    if (!parsed?.invalidRows.length) return;
    generateCsvDownload(
      "import-errors.csv",
      ["Row", "Name", "Contact", "Tier", "Error"],
      parsed.invalidRows.map((r) => [r.rowIndex, r.name, r.contact, r.tier, r.error || "Invalid"])
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Bulk CSV / Paste */}
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white">Bulk CSV / Sheets Import</h3>
          <FileSpreadsheet className="h-5 w-5 text-sky-400" />
        </div>
        <p className="text-xs text-slate-400">
          Upload a CSV file or paste rows directly from Google Sheets / Excel. Supports UTF-8 BOM,
          quoted fields, and automatic column detection.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/20">
            <Upload className="h-4 w-4" />
            Choose CSV File
            <input type="file" accept=".csv,.tsv,.txt" onChange={handleFile} className="hidden" />
          </label>

          <select
            value={defaultTier}
            onChange={(e) => {
              setDefaultTier(e.target.value);
              if (rawText.trim()) setParsed(parseAttendeeCsv(rawText, e.target.value));
            }}
            aria-label="Default pass tier"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            {DEFAULT_TIERS.map((t) => (
              <option key={t.id} value={t.id}>
                Default Tier: {t.label}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={5}
          value={rawText}
          onChange={(e) => handleParseText(e.target.value)}
          placeholder={"Name,Email,Tier\nAarav Patel,aarav@college.edu,VIP\nDiya Shah,9876543210,Standard"}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-200 placeholder-slate-600 focus:border-sky-500 focus:outline-none"
        />

        {parsed && (
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
            <div className="flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                {parsed.validRows.length} valid
              </span>
              {parsed.duplicateRows.length > 0 && (
                <span className="text-amber-400">
                  {parsed.duplicateRows.length} duplicates skipped
                </span>
              )}
              {parsed.invalidRows.length > 0 && (
                <button
                  type="button"
                  onClick={downloadErrors}
                  className="inline-flex items-center gap-1 text-rose-400 underline"
                >
                  <AlertCircle className="h-4 w-4" />
                  {parsed.invalidRows.length} invalid (download report)
                </button>
              )}
            </div>

            {progress && (
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Importing passes...</span>
                  <span>
                    {progress.done} / {progress.total}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-sky-500"
                    style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={!parsed.validRows.length || importMutation.isPending}
              onClick={() => importMutation.mutate()}
              className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
            >
              {importMutation.isPending
                ? "Generating Passes..."
                : `Generate ${parsed.validRows.length} Passes`}
            </button>
          </div>
        )}
      </div>

      {/* Single Attendee Quick Add */}
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h3 className="font-display text-xl font-bold text-white">Add Single Attendee</h3>
        <p className="text-xs text-slate-400">
          Quickly issue an individual pass with a 192-bit random bearer token.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (singleName.trim()) singleMutation.mutate();
          }}
          className="space-y-3"
        >
          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="single-name">
              Full Name *
            </label>
            <input
              id="single-name"
              required
              value={singleName}
              onChange={(e) => setSingleName(e.target.value)}
              placeholder="Attendee Name"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="single-contact">
              Email or Phone (Optional)
            </label>
            <input
              id="single-contact"
              value={singleContact}
              onChange={(e) => setSingleContact(e.target.value)}
              placeholder="email@example.com or +91..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300" htmlFor="single-tier">
              Pass Category
            </label>
            <select
              id="single-tier"
              value={singleTier}
              onChange={(e) => setSingleTier(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
            >
              {DEFAULT_TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={singleMutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {singleMutation.isPending ? "Creating..." : "Create Pass"}
          </button>
        </form>
      </div>
    </div>
  );
}

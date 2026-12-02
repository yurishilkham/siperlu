"use client";

import { useEffect, useState } from "react";
import Shell from "./Shell";
import AppFooter from "./AppFooter";
import HeroBanner from "./HeroBanner";
import RecentTable from "./RecentTable";
import QuickSearchCard from "./QuickSearchCard";
import DonutCard from "./DonutCard";
import CategorySection from "./CategorySection";
import ArchiveCatalog from "./ArchiveCatalog";
import { DEFAULT_FILTER, documentMatchesQuery } from "@/lib/data";
import { fetchDocuments } from "@/lib/api";
import { downloadArchiveDoc } from "@/lib/pdf";
import type {
  ArchiveDoc,
  ArchiveFilter,
  CategoryKey,
} from "@/lib/types";

const REFRESH_INTERVAL_MS = 30_000;

export default function PublicSite() {
  const [documents, setDocuments] = useState<ArchiveDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState<ArchiveFilter>(DEFAULT_FILTER);
  const [heroQuery, setHeroQuery] = useState("");
  const [downloads, setDownloads] = useState(0);

  useEffect(() => {
    let active = true;
    let inFlight = false;

    async function load(silent: boolean) {
      if (inFlight) return;
      inFlight = true;

      try {
        const items = await fetchDocuments();
        if (!active) return;

        setDocuments((previous) => {
          const changed =
            previous.length !== items.length ||
            items.some((item, index) => {
              const current = previous[index];
              return (
                !current ||
                current.id !== item.id ||
                current.updatedAt !== item.updatedAt
              );
            });
          return changed ? items : previous;
        });
        setLoadError("");
      } catch (error: unknown) {
        if (!active || silent) return;
        setLoadError(
          error instanceof Error ? error.message : "Gagal memuat arsip.",
        );
      } finally {
        if (active && !silent) setLoading(false);
        inFlight = false;
      }
    }

    void load(false);

    const interval = window.setInterval(() => {
      void load(true);
    }, REFRESH_INTERVAL_MS);

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") void load(true);
    }

    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  function runSearch(query: string): number {
    const keyword = query.trim();
    if (!keyword) return 0;

    const matches = documents.filter((item) =>
      documentMatchesQuery(item, keyword),
    ).length;

    setFilter((previous) => ({
      ...previous,
      cat: "semua",
      q: keyword,
      tahun: "",
    }));

    if (matches === 0) return 0;

    document
      .getElementById("arsip")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

    return matches;
  }

  function selectCategory(category: CategoryKey) {
    setFilter((previous) => ({ ...previous, cat: category }));
    document
      .getElementById("arsip")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetFilter() {
    setFilter(DEFAULT_FILTER);
    setHeroQuery("");
  }

  function handleDownload(document: ArchiveDoc) {
    downloadArchiveDoc(document, () => setDownloads((value) => value + 1));
  }

  return (
    <Shell variant="public">
      <div className="board">
        <HeroBanner
          variant="public"
          query={heroQuery}
          onQueryChange={setHeroQuery}
          onSearch={() => runSearch(heroQuery)}
        />
        {loadError ? <p className="load-note">{loadError}</p> : null}
        <div className="board-grid">
          <RecentTable documents={documents} onDownload={handleDownload} />
          <div className="board-side">
            <QuickSearchCard onSelect={selectCategory} />
            <DonutCard documents={documents} />
          </div>
        </div>
        <CategorySection
          documents={documents}
          active={filter.cat}
          onSelect={selectCategory}
        />
        <ArchiveCatalog
          documents={documents}
          filter={filter}
          onFilterChange={setFilter}
          onDownload={handleDownload}
          onReset={resetFilter}
          loading={loading}
        />
        <AppFooter />
      </div>
    </Shell>
  );
}

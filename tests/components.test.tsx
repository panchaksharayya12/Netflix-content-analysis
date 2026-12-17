import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EditorialKpiCard } from "../src/components/ui/EditorialKpiCard";
import { PosterTitleCard } from "../src/components/ui/PosterTitleCard";
import { StoryCallout } from "../src/components/ui/StoryCallout";
import type { TitleRecord } from "../src/lib/types";

const DEMO_TITLE: TitleRecord = {
  showId: "s1",
  type: "Movie",
  title: "Dick Johnson Is Dead",
  directors: ["Kirsten Johnson"],
  cast: [],
  countries: ["United States"],
  primaryCountry: "United States",
  dateAdded: "2021-09-25",
  addedYear: 2021,
  addedMonth: 9,
  releaseYear: 2020,
  rating: "PG-13",
  durationRaw: "90 min",
  durationMinutes: 90,
  seasons: null,
  genres: ["Documentaries"],
  primaryGenre: "Documentaries",
  description: "Inventive documentary portrait.",
};

describe("SCREENVAULT editorial UI components", () => {
  it("renders KPI card with formatted metric and badge", () => {
    render(
      <EditorialKpiCard
        indexLabel="KPI · 01"
        label="Total Titles"
        value={8803}
        badge="Deduplicated"
        footnote="Unique titles."
      />
    );
    expect(screen.getByText("Total Titles")).toBeInTheDocument();
    expect(screen.getByText("8,803")).toBeInTheDocument();
    expect(screen.getByText("Deduplicated")).toBeInTheDocument();
  });

  it("renders PosterTitleCard metadata and triggers selection callback", () => {
    const onSelect = vi.fn();
    render(<PosterTitleCard title={DEMO_TITLE} onSelect={onSelect} />);
    expect(screen.getByText("Dick Johnson Is Dead")).toBeInTheDocument();
    expect(screen.getByText("PG-13")).toBeInTheDocument();
    expect(screen.getByText("90 min")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith(DEMO_TITLE);
  });

  it("renders StoryCallout headline, body, and caveat note", () => {
    render(
      <StoryCallout
        headline="Movies lead catalogue count"
        body="Movies comprise 69.6% of records."
        note="Metadata only."
      />
    );
    expect(screen.getByText("Movies lead catalogue count")).toBeInTheDocument();
    expect(screen.getByText("Metadata only.")).toBeInTheDocument();
  });
});

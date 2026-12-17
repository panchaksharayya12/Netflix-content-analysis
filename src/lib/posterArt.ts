import type { TitleRecord } from "./types";

export interface PosterVisualSpec {
  src: string;
  alt: string;
  objectPosition: string;
  tintColor: string;
  categoryLabel: string;
}

const POSTER_VARIATIONS = {
  drama: {
    src: "/images/poster-drama.jpg",
    alt: "Atmospheric rainy European street cinema still",
    categoryLabel: "Festival Drama",
    tintColor: "rgba(184, 167, 232, 0.16)",
  },
  thriller: {
    src: "/images/poster-thriller.jpg",
    alt: "Neo-noir metro corridor cinema still",
    categoryLabel: "Thriller & Crime",
    tintColor: "rgba(255, 120, 107, 0.18)",
  },
  documentary: {
    src: "/images/poster-documentary.jpg",
    alt: "Documentary cinema lens and darkroom monitor still",
    categoryLabel: "Non-Fiction & Doc",
    tintColor: "rgba(215, 243, 106, 0.15)",
  },
  international: {
    src: "/images/poster-international.jpg",
    alt: "World cinema midnight street reflections still",
    categoryLabel: "World Cinema",
    tintColor: "rgba(184, 167, 232, 0.18)",
  },
  comedy: {
    src: "/images/poster-comedy.jpg",
    alt: "Stage spotlight and vintage microphone cinema still",
    categoryLabel: "Comedy & Stage",
    tintColor: "rgba(215, 243, 106, 0.18)",
  },
  scifi: {
    src: "/images/poster-scifi-anime.jpg",
    alt: "Speculative observatory twilight cosmos still",
    categoryLabel: "Sci-Fi & Animation",
    tintColor: "rgba(184, 167, 232, 0.2)",
  },
} as const;

const CROP_POSITIONS = [
  "object-center",
  "object-top",
  "object-[50%_30%]",
  "object-[50%_70%]",
];

export function selectPosterArt(title: TitleRecord): PosterVisualSpec {
  const joined = title.genres.join(" ").toLowerCase();
  const seed = Number.parseInt(title.showId.replace(/\D/g, ""), 10) || 1;
  const objectPosition = CROP_POSITIONS[seed % CROP_POSITIONS.length];

  if (joined.includes("documentar") || joined.includes("docuseries") || joined.includes("science & nature")) {
    return { ...POSTER_VARIATIONS.documentary, objectPosition };
  }
  if (joined.includes("stand-up") || joined.includes("comed") || joined.includes("music")) {
    return { ...POSTER_VARIATIONS.comedy, objectPosition };
  }
  if (
    joined.includes("thriller") ||
    joined.includes("crime") ||
    joined.includes("horror") ||
    joined.includes("myster") ||
    joined.includes("action")
  ) {
    return { ...POSTER_VARIATIONS.thriller, objectPosition };
  }
  if (
    joined.includes("sci-fi") ||
    joined.includes("fantasy") ||
    joined.includes("anime") ||
    joined.includes("kids") ||
    joined.includes("children")
  ) {
    return { ...POSTER_VARIATIONS.scifi, objectPosition };
  }
  if (
    joined.includes("international") ||
    joined.includes("korean") ||
    joined.includes("spanish") ||
    joined.includes("british")
  ) {
    return { ...POSTER_VARIATIONS.international, objectPosition };
  }
  return { ...POSTER_VARIATIONS.drama, objectPosition };
}

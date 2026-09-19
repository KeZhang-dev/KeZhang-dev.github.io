export interface OpenSourceStat {
  label: string;
  /** Display string, so leading zeros ("08") are preserved. */
  value: string;
}

/**
 * Static values for now: not connected to the GitHub API. Update by hand.
 * The heatmap beneath them is a sample pattern (see components/ContributionMap.tsx).
 */
export const openSourceStats: readonly OpenSourceStat[] = [
  { label: "CONTRIBUTIONS THIS YEAR", value: "168" },
  { label: "PUBLIC REPOSITORIES", value: "08" },
  { label: "PULL REQUESTS MERGED", value: "58" },
  { label: "STARS RECEIVED", value: "16" },
];

import publications from "./publications.generated.json";
import withoutDoi from "./publicationsWithoutDoi.json";

export { withoutDoi };
/** Counted from the records, so that the site never states a total of its own. */
export const publicationTotals = {
  all: publications.length + withoutDoi.length,
  withoutDoi: withoutDoi.length,
  asOf: "December 2026",
};

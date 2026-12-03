import type { DataTableUi, DataTablePaginationUi } from "../dist/index";

const ui = {
  root: ["p-0", { compact: true }],
  th: "px-4 text-xs",
  td: undefined,
  selectedRow: false,
} satisfies DataTableUi;

const paginationUi = {
  root: "bg-slate-50",
  pageButtonActive: "bg-blue-900 text-white",
} satisfies DataTablePaginationUi;

const invalid: DataTableUi = {
  // @ts-expect-error Styling keys are explicit rather than an open dictionary.
  unknownPart: "p-0",
};
void [ui, paginationUi, invalid];

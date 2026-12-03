import type { ClassValue } from "clsx";

/** Tailwind class overrides for the named parts of DataTable. */
export interface DataTableUi {
  root?: ClassValue;
  toolbar?: ClassValue;
  toolbarStart?: ClassValue;
  searchWrapper?: ClassValue;
  searchInput?: ClassValue;
  filters?: ClassValue;
  toolbarEnd?: ClassValue;
  selection?: ClassValue;
  selectionSummary?: ClassValue;
  selectionCount?: ClassValue;
  selectionIds?: ClassValue;
  selectionActions?: ClassValue;
  clearSelectionButton?: ClassValue;
  loading?: ClassValue;
  loadingSpinner?: ClassValue;
  loadingText?: ClassValue;
  error?: ClassValue;
  errorTitle?: ClassValue;
  errorIcon?: ClassValue;
  errorMessage?: ClassValue;
  retryButton?: ClassValue;
  retryIcon?: ClassValue;
  container?: ClassValue;
  loadingOverlay?: ClassValue;
  loadingOverlaySpinner?: ClassValue;
  loadingOverlayText?: ClassValue;
  scrollArea?: ClassValue;
  table?: ClassValue;
  thead?: ClassValue;
  headerRow?: ClassValue;
  th?: ClassValue;
  sortButton?: ClassValue;
  sortIcon?: ClassValue;
  sortIconActive?: ClassValue;
  headerContent?: ClassValue;
  tbody?: ClassValue;
  td?: ClassValue;
  emptyCell?: ClassValue;
  emptyContent?: ClassValue;
  emptyIcon?: ClassValue;
  tfoot?: ClassValue;
  footerCell?: ClassValue;
  tr?: ClassValue;
  selectedRow?: ClassValue;
}

/** Shared by standalone pagination and DataTable.paginationUi. */
export interface DataTablePaginationUi {
  root?: ClassValue;
  layout?: ClassValue;
  summaryWrapper?: ClassValue;
  summary?: ClassValue;
  summaryValue?: ClassValue;
  perPage?: ClassValue;
  perPageLabel?: ClassValue;
  perPageSelect?: ClassValue;
  nav?: ClassValue;
  previousButton?: ClassValue;
  previousLabel?: ClassValue;
  previousIcon?: ClassValue;
  ellipsis?: ClassValue;
  nextButton?: ClassValue;
  nextLabel?: ClassValue;
  nextIcon?: ClassValue;
  pageButton?: ClassValue;
  pageButtonActive?: ClassValue;
}

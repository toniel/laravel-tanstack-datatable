<script setup lang="ts">
import type { LaravelPaginationResponse } from "@toniel/laravel-tanstack-pagination";
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import { computed } from "vue";
import { cn } from "../lib/utils";
import type { DataTablePaginationUi } from "../types/ui";
import { useElementId } from "../lib/id";

interface Props {
  pagination?: LaravelPaginationResponse | null;
  perPageOptions?: number[];
  currentPerPage?: number;
  showPerPageSelector?: boolean;
  ui?: DataTablePaginationUi;
}

interface Emits {
  pageChange: [page: number];
  perPageChange: [perPage: number];
}

const props = withDefaults(defineProps<Props>(), {
  pagination: null,
  perPageOptions: () => [10, 15, 25, 50, 100],
  currentPerPage: 10,
  showPerPageSelector: true,
  ui: () => ({}),
});

const emit = defineEmits<Emits>();

// Unique id so <label for> binds to this table's own select.
const perPageId = useElementId("per-page");

const canGoPrevious = computed(() =>
  props.pagination ? props.pagination.meta.current_page > 1 : false,
);

const canGoNext = computed(() =>
  props.pagination
    ? props.pagination.meta.current_page < props.pagination.meta.last_page
    : false,
);

const visiblePages = computed(() => {
  if (!props.pagination) return [];

  const current = props.pagination.meta.current_page;
  const last = props.pagination.meta.last_page;
  const delta = 2;
  const range = [];
  const rangeWithDots = [];
  let l: number | undefined;

  for (let i = 1; i <= last; i++) {
    if (
      i === 1 ||
      i === last ||
      (i >= current - delta && i <= current + delta)
    ) {
      range.push(i);
    }
  }

  for (const i of range) {
    if (l) {
      if (i - l === 2) {
        rangeWithDots.push(l + 1);
      } else if (i - l !== 1) {
        rangeWithDots.push("...");
      }
    }
    rangeWithDots.push(i);
    l = i;
  }

  return rangeWithDots;
});

const goToPage = (page: number | string) => {
  if (typeof page === "number") {
    emit("pageChange", page);
  }
};

const goToPreviousPage = () => {
  if (canGoPrevious.value && props.pagination) {
    emit("pageChange", props.pagination.meta.current_page - 1);
  }
};

const goToNextPage = () => {
  if (canGoNext.value && props.pagination) {
    emit("pageChange", props.pagination.meta.current_page + 1);
  }
};
</script>

<template>
  <div
    v-if="pagination && pagination.meta.last_page > 1"
    :class="
      cn(
        'flex items-center justify-between border-t border-border bg-background px-4 py-3 sm:px-6',
        ui.root,
      )
    "
  >
    <div
      :class="
        cn(
          'flex flex-1 flex-wrap items-center justify-between gap-4',
          ui.layout,
        )
      "
    >
      <div :class="cn('flex items-center gap-4', ui.summaryWrapper)">
        <p
          :class="
            cn('hidden text-sm text-muted-foreground sm:block', ui.summary)
          "
        >
          Showing
          <span :class="cn('font-medium', ui.summaryValue)">{{
            pagination.meta.from
          }}</span>
          to
          <span :class="cn('font-medium', ui.summaryValue)">{{
            pagination.meta.to
          }}</span>
          of
          <span :class="cn('font-medium', ui.summaryValue)">{{
            pagination.meta.total
          }}</span>
          results
        </p>
      </div>

      <div
        v-if="showPerPageSelector"
        :class="cn('flex items-center gap-2', ui.perPage)"
      >
        <label
          :for="perPageId"
          :class="cn('text-sm text-muted-foreground', ui.perPageLabel)"
        >
          Rows per page:
        </label>
        <select
          :id="perPageId"
          :value="currentPerPage"
          :class="
            cn(
              'rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
              ui.perPageSelect,
            )
          "
          @change="
            emit(
              'perPageChange',
              Number(($event.target as HTMLSelectElement).value),
            )
          "
        >
          <option
            v-for="option in perPageOptions"
            :key="option"
            :value="option"
          >
            {{ option }}
          </option>
        </select>
      </div>

      <div>
        <nav
          :class="
            cn(
              'relative z-0 inline-flex -space-x-px rounded-md shadow-sm',
              ui.nav,
            )
          "
          aria-label="Pagination"
        >
          <button
            type="button"
            :disabled="!canGoPrevious"
            :class="
              cn(
                'relative inline-flex items-center rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50',
                ui.pageButton,
                ui.previousButton,
              )
            "
            @click="goToPreviousPage"
          >
            <span :class="cn('sr-only', ui.previousLabel)">Previous</span>
            <ChevronLeft
              :class="cn('h-5 w-5', ui.previousIcon)"
              aria-hidden="true"
            />
          </button>

          <template v-for="(page, index) in visiblePages" :key="index">
            <button
              v-if="page !== '...'"
              type="button"
              :aria-current="
                page === pagination.meta.current_page ? 'page' : undefined
              "
              :aria-label="`Go to page ${page}`"
              :class="
                cn(
                  'relative inline-flex items-center border px-4 py-2 text-sm font-medium',
                  page === pagination.meta.current_page
                    ? 'z-10 border-primary bg-primary/10 text-primary'
                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700',
                  ui.pageButton,
                  page === pagination.meta.current_page && ui.pageButtonActive,
                )
              "
              @click="goToPage(page as number)"
            >
              {{ page }}
            </button>
            <span
              v-else
              aria-hidden="true"
              :class="
                cn(
                  'relative inline-flex items-center border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-400',
                  ui.ellipsis,
                )
              "
            >
              ...
            </span>
          </template>

          <button
            type="button"
            :disabled="!canGoNext"
            :class="
              cn(
                'relative inline-flex items-center rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50',
                ui.pageButton,
                ui.nextButton,
              )
            "
            @click="goToNextPage"
          >
            <span :class="cn('sr-only', ui.nextLabel)">Next</span>
            <ChevronRight
              :class="cn('h-5 w-5', ui.nextIcon)"
              aria-hidden="true"
            />
          </button>
        </nav>
      </div>
    </div>
  </div>
</template>

# Laravel TanStack DataTable

[![npm version](https://img.shields.io/npm/v/@toniel/laravel-tanstack-datatable)](https://www.npmjs.com/package/@toniel/laravel-tanstack-datatable)
[![npm downloads](https://img.shields.io/npm/dm/@toniel/laravel-tanstack-datatable)](https://www.npmjs.com/package/@toniel/laravel-tanstack-datatable)
[![GitHub](https://img.shields.io/github/license/toniel/laravel-tanstack-datatable)](https://github.com/toniel/laravel-tanstack-datatable/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/toniel/laravel-tanstack-datatable)](https://github.com/toniel/laravel-tanstack-datatable)

Vue 3 DataTable components for Laravel pagination with TanStack Query and TanStack Table.

> **Companion Package**: This package works together with [`@toniel/laravel-tanstack-pagination`](https://github.com/toniel/laravel-tanstack-pagination) - the core composables library.

## Styling API (0.4.0)

Version `0.4.0` adds `ui`, `paginationUi`, and `embedded` for appearance
customization. Published versions through `0.3.0` do not include these props.
See [Customizing appearance](#customizing-appearance) for examples and the CSS
migration guide.

## Installation

```bash
npm install @toniel/laravel-tanstack-datatable @toniel/laravel-tanstack-pagination
# or
yarn add @toniel/laravel-tanstack-datatable @toniel/laravel-tanstack-pagination
# or
pnpm add @toniel/laravel-tanstack-datatable @toniel/laravel-tanstack-pagination
# or
bun add @toniel/laravel-tanstack-datatable @toniel/laravel-tanstack-pagination
```

### Peer Dependencies

This package requires the following peer dependencies:

```bash
npm install vue @tanstack/vue-table @toniel/laravel-tanstack-pagination \
  clsx tailwind-merge @lucide/vue
```

| Peer | Range |
| --- | --- |
| `vue` | `^3.0.0` |
| `@tanstack/vue-table` | `^9.0.0` |
| `@toniel/laravel-tanstack-pagination` | `^0.1.0` |
| `clsx` | `^2.0.0` |
| `tailwind-merge` | `^2.0.0 \|\| ^3.0.0` |
| `@lucide/vue` | `^1.0.0` |

> **Icons moved packages in 0.3.0.** `lucide-vue-next` is deprecated upstream in
> favour of `@lucide/vue`. If you are upgrading from `0.2.x`, swap the package —
> the icon names are unchanged. See [Migrating from lucide-vue-next](#migrating-from-lucide-vue-next).

> **Requires TanStack Table v9.** This package uses the v9 `useTable` API. If you
> are still on `@tanstack/vue-table` v8, stay on `@toniel/laravel-tanstack-datatable@0.1.x`.
> See [Migrating to v9](#migrating-to-tanstack-table-v9) below.

### Tailwind Setup (required)

This package ships **no stylesheet** — there is no `style.css` to import. The
components are styled with Tailwind utility classes that live inside the shipped
JavaScript, so Tailwind in *your* app has to scan those files or every class is
purged and the table renders unstyled.

Add the package's `dist` to your `content` globs:

```js
// tailwind.config.js
export default {
  content: [
    './resources/**/*.{vue,js,ts}',
    './node_modules/@toniel/laravel-tanstack-datatable/dist/**/*.{js,mjs,cjs}',
  ],
  darkMode: 'class',
  // ...
}
```

Tailwind v4 users declare the same thing in CSS:

```css
@import 'tailwindcss';
@source '../../node_modules/@toniel/laravel-tanstack-datatable/dist';
```

**shadcn-vue CSS variables are also required.** The components use semantic
classes (`bg-background`, `text-muted-foreground`, `border-input`,
`focus-visible:ring-ring`, `bg-accent`, `text-primary`) that resolve through the
shadcn-vue theme variables. If your project was not set up with
[shadcn-vue](https://www.shadcn-vue.com/docs/installation.html), define
`--background`, `--foreground`, `--muted`, `--muted-foreground`, `--border`,
`--input`, `--ring`, `--accent`, `--accent-foreground`, and `--primary` in your
base layer — otherwise those elements fall back to transparent or inherit.

## Quick Start

### Basic Usage

```vue
<script setup lang="ts">
import { usePagination } from '@toniel/laravel-tanstack-pagination'
import { DataTable, type DataTableFeatures } from '@toniel/laravel-tanstack-datatable'
import { createColumnHelper } from '@tanstack/vue-table'
import axios from 'axios'

// Define your data type
interface User {
  id: number
  name: string
  email: string
}

// Create columns — v9 takes the feature set as the first generic
const columnHelper = createColumnHelper<DataTableFeatures, User>()

const columns = [
  columnHelper.accessor('id', {
    header: 'ID',
  }),
  columnHelper.accessor('name', {
    header: 'Name',
  }),
  columnHelper.accessor('email', {
    header: 'Email',
  }),
]

// Use pagination composable
const {
  tableData,
  pagination,
  search,
  currentPerPage,
  sortBy,
  sortDirection,
  isLoading,
  error,
  handlePageChange,
  handlePerPageChange,
  handleSearchChange,
  handleSortChange,
  refetch,
} = usePagination(
  (filters) => axios.get('/api/users', { params: filters }),
  { queryKey: 'users', defaultPerPage: 10 }
)
</script>

<template>
  <DataTable
    :data="tableData"
    :columns="columns"
    :pagination="pagination"
    :is-loading="isLoading"
    :error="error"
    :search="search"
    :current-per-page="currentPerPage"
    :sort-by="sortBy"
    :sort-direction="sortDirection"
    title="Users"
    item-name="users"
    @page-change="handlePageChange"
    @per-page-change="handlePerPageChange"
    @search-change="handleSearchChange"
    @sort-change="handleSortChange"
    @retry="refetch"
  />
</template>
```

## Customizing appearance

`ui` and `paginationUi` provide typed Tailwind class overrides without depending
on the component's internal DOM structure. Defaults are merged first through
`clsx` and `tailwind-merge`; conflicting utilities in your overrides win.
Strings, arrays, and conditional class objects are supported. Omitted parts keep
their default styles, and changing either object updates the component reactively.

```vue
<script setup lang="ts">
import {
  DataTable,
  type DataTableUi,
  type DataTablePaginationUi,
} from '@toniel/laravel-tanstack-datatable'

const tableUi = {
  thead: 'bg-slate-50',
  th: 'h-auto px-[18px] py-[11px] text-[10px] font-extrabold uppercase tracking-wider text-slate-500',
  sortButton: 'p-0 hover:bg-transparent',
  td: 'px-[18px] py-[14px] text-sm text-slate-700',
  tr: 'hover:bg-slate-50',
} satisfies DataTableUi

const paginationUi = {
  root: 'bg-slate-50 px-5 py-4',
  nav: 'gap-1 space-x-0 shadow-none',
  pageButton: 'rounded-md',
  pageButtonActive: 'border-blue-900 bg-blue-900 text-white',
} satisfies DataTablePaginationUi
</script>

<template>
  <!-- The parent supplies the card and external filters. -->
  <section class="overflow-hidden rounded-xl border bg-white">
    <DataTable
      embedded
      :ui="tableUi"
      :pagination-ui="paginationUi"
      :show-search="false"
      :columns="columns"
      :data="rows"
      :pagination="pagination"
      @page-change="handlePageChange"
      @per-page-change="handlePerPageChange"
      @sort-change="handleSortChange"
    />
  </section>
</template>
```

`columns`, `rows`, `pagination`, and the event handlers above are supplied by
your existing table query. Keep application colors and presets in your app; the
library provides styling hooks rather than product-specific themes. Tailwind
must scan your preset files as well as the package's `dist` (see Tailwind Setup).
Existing CSS theme variables such as `--primary`, `--border`, and `--muted`
continue to work.

### Layout and table parts

`embedded` defaults to `false`. Enabling it removes the outer padding/gap and
nested card border/radius; custom `ui` overrides are applied after this preset.
It does not hide search, filters, selection controls, loading states, or pagination.
The toolbar is omitted only when search is hidden and neither the `filters` nor
`header` slot is supplied. Remove old CSS that hides the first child or assumes
a fixed wrapper hierarchy when switching to this API.

Available `DataTableUi` keys:

| Area | Keys |
| --- | --- |
| Layout and controls | `root`, `toolbar`, `toolbarStart`, `toolbarEnd`, `searchWrapper`, `searchInput`, `filters` |
| Table structure | `container`, `scrollArea`, `table`, `thead`, `headerRow`, `th`, `headerContent`, `tbody`, `tr`, `td`, `tfoot`, `footerCell` |
| Sorting | `sortButton`, `sortIcon`, `sortIconActive` |
| Selection | `selectedRow`, `selection`, `selectionSummary`, `selectionCount`, `selectionIds`, `selectionActions`, `clearSelectionButton` |
| Loading | `loading`, `loadingSpinner`, `loadingText`, `loadingOverlay`, `loadingOverlaySpinner`, `loadingOverlayText` |
| Error | `error`, `errorTitle`, `errorIcon`, `errorMessage`, `retryButton`, `retryIcon` |
| Empty result | `emptyCell`, `emptyContent`, `emptyIcon` |

`tr` styles every body row; `selectedRow` styles selected rows. Existing
`rowClassName` strings/functions are still applied last, so per-record styles
retain precedence. Cell contents and action buttons remain customizable through
your column definitions.

### Migrating from CSS overrides

Remove selectors that depend on wrapper nesting, including rules such as:

```css
/* Remove this when adopting the styling API. */
.table-card :deep(> div > div:first-child) {
  display: none;
}
```

When the toolbar is omitted, the table container can become the first child;
keeping this selector can hide the table itself. Replace structural fixes with
`embedded` and named overrides:

```vue
<DataTable
  embedded
  :show-search="false"
  :ui="{ th: 'px-5 py-3 text-xs uppercase', td: 'px-5 py-4' }"
  :pagination-ui="{ pageButtonActive: 'bg-blue-900 text-white' }"
  :columns="columns"
  :data="rows"
  :pagination="pagination"
/>
```

Keep application presets in a file such as `resources/js/lib/dataTableUi.ts`.
Use complete Tailwind class strings so the app's scanner can discover them.
Colors can also use existing CSS theme variables. Cell content, status badges,
and Edit/Delete buttons remain in your column renderers; the library does not
supply application-specific action styles.

Class precedence is default styles, then the `embedded` preset, then the named
`ui` override. Selected-row styling is merged after `ui.tr`, and `rowClassName`
is applied last. Supplying no styling props keeps the normal default layout;
the empty-toolbar removal applies whenever search and both toolbar slots are
absent.

### Pagination parts

Use `paginationUi` on `DataTable`, or `ui` on standalone `DataTablePagination`:

```vue
<DataTablePagination :pagination="pagination" :ui="paginationUi" />
```

Available `DataTablePaginationUi` keys:

| Area | Keys |
| --- | --- |
| Layout | `root`, `layout`, `summaryWrapper`, `summary`, `summaryValue` |
| Page size | `perPage`, `perPageLabel`, `perPageSelect` |
| Navigation | `nav`, `pageButton`, `pageButtonActive`, `previousButton`, `nextButton`, `ellipsis` |
| Accessible labels and icons | `previousLabel`, `previousIcon`, `nextLabel`, `nextIcon` |

`pageButton` applies to numbered, previous, and next buttons. The active page
and previous/next overrides are merged after it. Pagination still follows the
existing behavior: it is rendered only when there is more than one page.

## Features

### Core Features
- **Search** input; debounce is provided by the companion `usePagination` composable
- **Pagination** with Laravel meta
- **Sorting** events for server-side queries
- **Custom Filters** with state persistence across pages
- **Row selection** with bulk actions
- **Row styling** with conditional class support
- **Dark mode** support
- **Loading states** & error handling
- **Fully customizable** via slots

### Component Props

#### DataTable Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | `Array` | `[]` | Table data array |
| `columns` | `ColumnDef<DataTableFeatures, T>[]` | required | TanStack Table v9 column definitions |
| `pagination` | `LaravelPaginationResponse` | `null` | Laravel pagination response |
| `isLoading` | `boolean` | `false` | Loading state |
| `error` | `Error` | `null` | Error object |
| `search` | `string` | `''` | Search query |
| `filters` | `Record<string, any>` | `{}` | Custom filter state |
| `currentPerPage` | `number` | `10` | Current items per page |
| `perPageOptions` | `number[]` | `[10,15,25,50,100]` | Per page options |
| `sortBy` | `string` | `null` | Current sort column |
| `sortDirection` | `'asc'\|'desc'` | `'asc'` | Sort direction |
| `enableRowSelection` | `boolean` | `false` | Enable row selection |
| `ui` | `DataTableUi` | `{}` | Tailwind class overrides for named table parts |
| `paginationUi` | `DataTablePaginationUi` | `{}` | Class overrides forwarded to pagination |
| `embedded` | `boolean` | `false` | Remove padding/gap and the nested card shell |
| `rowSelection` | `RowSelectionState` | `{}` | Selected rows state |
| `getRowId` | `(row) => string \| number` | `(row) => row.id` | Get unique row ID (stringified internally) |
| `showSelectionInfo` | `boolean` | `true` | Show selection info bar when rows are selected |
| `showSearch` | `boolean` | `true` | Show search input |
| `showPerPageSelector` | `boolean` | `true` | Show per page selector |
| `rowClassName` | `string \| ((row: any) => string)` | `''` | Custom CSS class(es) for rows |
| `title` | `string` | `'Items'` | Table title |
| `itemName` | `string` | `'items'` | Item name for pluralization |
| `loadingText` | `string` | `'Loading...'` | Loading text |
| `errorTitle` | `string` | `'Error loading data'` | Error title |
| `emptyStateText` | `string` | `'No items found'` | Empty state text |
| `searchPlaceholder` | `string` | `'Search...'` | Search input placeholder |
| `searchLabel` | `string` | `'Search'` | Accessible name for the search input |

#### DataTable Events

| Event | Payload | Description |
|-------|---------|-------------|
| `pageChange` | `number` | Emitted when page changes |
| `perPageChange` | `number` | Emitted when per page changes |
| `searchChange` | `string` | Emitted on **every keystroke** — not debounced. Debounce in the parent before requesting. |
| `sortChange` | `string` | Emitted when sort column changes |
| `filterChange` | `Record<string, any>` | Emitted when filters change |
| `retry` | - | Emitted when retry button clicked |
| `update:rowSelection` | `RowSelectionState` | Emitted when row selection changes |

### Slots

#### `filters` Slot
Add custom filters next to search input. The slot now provides the current filter state:

```vue
<DataTable :filters="myFilters" @filter-change="handleFilterChange" ...>
  <template #filters="{ filters }">
    <select v-model="filters.status" class="...">
      <option value="">All Status</option>
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>
    <select v-model="filters.category" class="...">
      <option value="">All Categories</option>
      <option value="A">Category A</option>
      <option value="B">Category B</option>
    </select>
  </template>
</DataTable>
```

**Slot Props:**
- `filters` - Current filter state object (use for v-model bindings inside the slot)

#### `header` Slot
Add action buttons (e.g., Create button):

```vue
<DataTable ...>
  <template #header>
    <button @click="openCreateModal" class="...">
      Add User
    </button>
  </template>
</DataTable>
```

#### `bulk-actions` Slot
Add bulk action buttons when rows are selected:

```vue
<DataTable
  :enable-row-selection="true"
  v-model:row-selection="selectedRows"
  ...
>
  <template #bulk-actions="{ selectedIds, clearSelection }">
    <button @click="bulkDelete(selectedIds)" class="...">
      Delete Selected
    </button>
    <button @click="clearSelection" class="...">
      Clear
    </button>
  </template>
</DataTable>
```

Receives the same slot props as [`selection-info`](#selection-info-slot).

#### `selection-info` Slot
Fully customize the selection info bar (replaces the default blue bar):

```vue
<DataTable
  :enable-row-selection="true"
  v-model:row-selection="selectedRows"
  ...
>
  <template #selection-info="{ selectedIds, selectedCount, clearSelection }">
    <div class="your-custom-class">
      {{ selectedCount }} items selected
      <button @click="handleBulkAction(selectedIds)">Action</button>
      <button @click="clearSelection">Clear</button>
    </div>
  </template>
</DataTable>
```

Slot props available:
- `selectedIds` — IDs of **every** selected row, across all pages
- `selectedCount` — number of selected rows, across all pages
- `currentPageSelectedData` — row objects for the selected rows **on the current page only**
- `hasOffPageSelection` — `true` when the selection extends beyond the loaded page, i.e. when `currentPageSelectedData` is an incomplete view
- `clearSelection` — clear all selections
- `selectAllCurrentPage` — select all rows on the current page
- `deselectAllCurrentPage` — deselect all rows on the current page

> **Selection spans pages, row data does not.** With server-side pagination the
> component only ever receives the current page's rows, so it cannot hand you
> objects for rows selected on other pages. Drive bulk actions from
> `selectedIds` (send them to the server); reach for `currentPageSelectedData`
> only when you specifically want the visible subset, and check
> `hasOffPageSelection` if acting on a partial set would be wrong.

```vue
<template #bulk-actions="{ selectedIds, hasOffPageSelection }">
  <span v-if="hasOffPageSelection" class="text-xs">
    Includes rows on other pages
  </span>
  <!-- correct: the server resolves the ids -->
  <button @click="axios.post('/users/bulk-delete', { ids: selectedIds })">
    Delete Selected
  </button>
</template>
```

## Custom Filters

This package supports custom filters that persist correctly when changing pages.

### Basic Usage with `usePagination`

The `usePagination` composable provides built-in filter management:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { usePagination } from '@toniel/laravel-tanstack-pagination'
import { DataTable } from '@toniel/laravel-tanstack-datatable'

// Use pagination composable with filter support
const {
  tableData,
  pagination,
  isLoading,
  search,
  currentPerPage,
  sortBy,
  sortDirection,
  customFilters,
  handlePageChange,
  handlePerPageChange,
  handleSearchChange,
  handleSortChange,
  setFilter,
  removeFilter,
  refetch,
} = usePagination(
  (filters) => axios.get('/api/users', { params: filters }),
  { queryKey: 'users', defaultPerPage: 10 }
)

// Set custom filters
const updateStatusFilter = (status: string) => {
  if (status) {
    setFilter('status', status)
  } else {
    removeFilter('status')
  }
  refetch()
}

const updateCategoryFilter = (category: string) => {
  if (category) {
    setFilter('category', category)
  } else {
    removeFilter('category')
  }
  refetch()
}
</script>

<template>
  <DataTable
    :data="tableData"
    :columns="columns"
    :pagination="pagination"
    :is-loading="isLoading"
    :search="search"
    :current-per-page="currentPerPage"
    :sort-by="sortBy"
    :sort-direction="sortDirection"
    :filters="customFilters"
    @page-change="handlePageChange"
    @per-page-change="handlePerPageChange"
    @search-change="handleSearchChange"
    @sort-change="handleSortChange"
    @filter-change="handleFilterChange"
  >
    <template #filters="{ filters }">
      <select 
        :value="filters.status || ''" 
        @change="updateStatusFilter(($event.target as HTMLSelectElement).value)"
      >
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    </template>
  </DataTable>
</template>
```

### Using `handleFilterChange`

For bulk filter updates, use the `handleFilterChange` function:

```vue
<script setup lang="ts">
const {
  customFilters,
  handleFilterChange,
  handlePageChange,
  // ...
} = usePagination(fetchFn, { queryKey: 'users' })

// Bulk update filters
const applyFilters = (newFilters: Record<string, any>) => {
  handleFilterChange(newFilters)
}
</script>

<template>
  <DataTable
    :filters="customFilters"
    @filter-change="handleFilterChange"
    ...
  />
</template>
```

### Using Filters Slot with v-model

For cleaner v-model binding inside the filters slot:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { usePagination } from '@toniel/laravel-tanstack-pagination'

const {
  customFilters,
  handleFilterChange,
  // ...
} = usePagination(fetchFn, { queryKey: 'users' })

// Create a writable computed for two-way binding
const filtersModel = computed({
  get: () => customFilters.value,
  set: (val) => handleFilterChange(val)
})
</script>

<template>
  <DataTable
    :filters="customFilters"
    @filter-change="handleFilterChange"
  >
    <template #filters="{ filters }">
      <!-- Direct v-model binding using filters from slot -->
      <select v-model="filters.status">
        <option value="">All Status</option>
        <option value="active">Active</option>
      </select>
    </template>
  </DataTable>
</template>
```

### Filter Methods Reference

| Method | Description |
|--------|-------------|
| `setFilter(key, value)` | Set a single filter key-value pair |
| `removeFilter(key)` | Remove a filter by key |
| `handleFilterChange(filters)` | Bulk update all filters at once |
| `resetFilters()` | Reset all filters to defaults |
| `customFilters` | Reactive ref containing current filter state |

## Advanced Examples

### With Row Selection

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { RowSelectionState } from '@tanstack/vue-table'

const selectedRows = ref<RowSelectionState>({})

const bulkDelete = async (ids: string[]) => {
  await axios.delete('/api/users/bulk', { data: { ids } })
  selectedRows.value = {}
}
</script>

<template>
  <DataTable
    :enable-row-selection="true"
    v-model:row-selection="selectedRows"
    ...
  >
    <template #bulk-actions="{ selectedIds, clearSelection }">
      <button @click="bulkDelete(selectedIds)">Delete</button>
      <button @click="clearSelection">Clear</button>
    </template>
  </DataTable>
</template>
```

### With Custom Columns (Actions)

```vue
<script setup lang="ts">
const columns = [
  columnHelper.accessor('id', { header: 'ID' }),
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => h('div', { class: 'flex gap-2' }, [
      h('button', { onClick: () => edit(row.original) }, 'Edit'),
      h('button', { onClick: () => remove(row.original) }, 'Delete'),
    ]),
  }),
]
</script>
```

### With Checkbox Column

```vue
<script setup lang="ts">
import { Checkbox } from 'your-ui-library' // or native input

const columns = [
  columnHelper.display({
    id: 'select',
    header: ({ table }) => h(Checkbox, {
      checked: table.getIsAllPageRowsSelected(),
      onUpdate: (val) => table.toggleAllPageRowsSelected(!!val),
    }),
    cell: ({ row }) => h(Checkbox, {
      checked: row.getIsSelected(),
      onUpdate: (val) => row.toggleSelected(!!val),
    }),
  }),
  // ... other columns
]
</script>
```

### Using `useRowSelection` Composable

For more control over row selection, use the `useRowSelection` composable:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useRowSelection, type DataTableFeatures } from '@toniel/laravel-tanstack-datatable'
import { createColumnHelper } from '@tanstack/vue-table'

interface User {
  id: number
  name: string
  email: string
}

const tableData = ref<User[]>([])

const {
  rowSelection,
  selectedRowIds,
  selectedRowData,
  isAllCurrentPageSelected,
  clearSelection,
  toggleAllCurrentPage,
  toggleRowSelection,
  getSelectionColumn,
} = useRowSelection<User>({
  data: tableData,
  getRowId: (row) => String(row.id),
})

const columnHelper = createColumnHelper<DataTableFeatures, User>()

const columns = [
  getSelectionColumn({ size: 50 }), // Automatic checkbox column
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.accessor('email', { header: 'Email' }),
]

const handleBulkDelete = async () => {
  await axios.delete('/api/users/bulk', { data: { ids: selectedRowIds.value } })
  clearSelection()
  // refetch data...
}
</script>

<template>
  <DataTable
    :data="tableData"
    :columns="columns"
    :enable-row-selection="true"
    v-model:row-selection="rowSelection"
    :show-selection-info="false"
  >
    <template #selection-info="{ selectedIds, selectedCount, clearSelection }">
      <div class="flex items-center gap-4 p-4 bg-red-50 rounded-lg">
        <span>{{ selectedCount }} users selected</span>
        <button @click="handleBulkDelete" class="btn-danger">Delete</button>
        <button @click="clearSelection">Clear</button>
      </div>
    </template>
  </DataTable>
</template>
```

#### `useRowSelection` API

| Property/Method | Type | Description |
|-----------------|------|-------------|
| `rowSelection` | `Ref<RowSelectionState>` | Reactive selection state |
| `selectedRowIds` | `Ref<string[]>` | Array of selected row IDs |
| `selectedRowData` | `Ref<T[]>` | Array of selected row data |
| `isAllCurrentPageSelected` | `Ref<boolean>` | Whether all current page rows are selected |
| `isSomeCurrentPageSelected` | `Ref<boolean>` | Whether some (but not all) rows are selected |
| `clearSelection` | `() => void` | Clear all selections |
| `toggleAllCurrentPage` | `() => void` | Toggle select all on current page |
| `toggleRowSelection` | `(id: string) => void` | Toggle single row selection |
| `selectRows` | `(ids: string[]) => void` | Select multiple rows by IDs |
| `deselectRows` | `(ids: string[]) => void` | Deselect multiple rows by IDs |
| `getSelectionColumn` | `(options?) => ColumnDef<DataTableFeatures, T>` | Get a checkbox column definition |

#### `getSelectionColumn` Options

```ts
getSelectionColumn({
  headerClass: 'flex items-center justify-center',
  cellClass: 'flex items-center justify-center',
  checkboxClass: 'w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded',
  size: 50,
})
```

## Row Styling

Style rows conditionally using the `rowClassName` prop. Accept a static string for all rows, or a function for per-row styling.

### Static Class

Apply the same class to all rows:

```vue
<DataTable
  :columns="columns"
  :data="tableData"
  row-class-name="bg-green-50 dark:bg-green-900/20"
/>
```

### Conditional Per-Row Styling

Use a function to style rows based on their data:

```vue
<DataTable
  :columns="columns"
  :data="tableData"
  :row-class-name="(row) => {
    if (row.status === 'active') return 'bg-green-50 dark:bg-green-900/20';
    if (row.status === 'inactive') return 'bg-red-50 dark:bg-red-900/20';
    if (row.status === 'pending') return 'bg-yellow-50 dark:bg-yellow-900/20';
    if (row.priority === 'high') return 'border-l-4 border-l-orange-500';
    if (row.amount > 1000000) return 'bg-purple-50 dark:bg-purple-900/20 font-semibold';
    return '';
  }"
/>
```

The function receives `row.original` — the raw data object from your backend — so you can access any field.

## Styling

This package uses Tailwind CSS utility classes. Make sure Tailwind is configured in your project.

### Dark Mode

Dark mode is automatically supported via Tailwind's `dark:` classes. Configure dark mode in your `tailwind.config.js`:

```js
module.exports = {
  darkMode: 'class', // or 'media'
  // ...
}
```

### Custom Styling

You can override styles using Tailwind classes or custom CSS:

```css
/* Custom table styles */
.data-table {
  /* Your custom styles */
}
```

## Theming

The components use Tailwind CSS and support dark mode out of the box. You can customize colors by:

1. **Using Tailwind Config:**
```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        // Customize colors here
      }
    }
  }
}
```

2. **CSS Variables:**
```css
:root {
  --color-primary: ...;
  --color-border: ...;
}
```

## Migrating to TanStack Table v9

Version `0.2.0` of this package moves from TanStack Table v8 to v9. The
component internals are handled for you — the changes below are what you need
to make in **your own** column definitions.

### 1. Column generics take the feature set first

v9 gates its APIs behind explicitly registered features, so column types now
carry a `TFeatures` generic. This package exports its feature set as
`DataTableFeatures`:

```diff
- import { createColumnHelper } from '@tanstack/vue-table'
+ import { createColumnHelper } from '@tanstack/vue-table'
+ import type { DataTableFeatures } from '@toniel/laravel-tanstack-datatable'

- const columnHelper = createColumnHelper<User>()
+ const columnHelper = createColumnHelper<DataTableFeatures, User>()
```

The same applies to bare `ColumnDef` annotations:

```diff
- const columns: ColumnDef<User>[] = [...]
+ const columns: ColumnDef<DataTableFeatures, User>[] = [...]
```

### 2. Row types must be objects or arrays

v9 restricts `RowData` to `Record<string, any> | Array<any>`. `useRowSelection<T>`
now carries that constraint, so a primitive row type will no longer compile.
Use an explicit object type for your rows.

### 3. Upgrade the peer dependency

```bash
npm install @tanstack/vue-table@^9
```

If you cannot upgrade yet, pin `@toniel/laravel-tanstack-datatable@0.1.x`,
which stays on v8.

### What did not change

The `DataTable` props, events, and slots are unchanged, as are all
`useRowSelection` helpers. If you only ever passed columns built from
`createColumnHelper` and did not call TanStack APIs directly, adding the
generic is the whole migration.

## Migrating from lucide-vue-next

`0.3.0` moves the icon peer dependency from `lucide-vue-next` to `@lucide/vue`.
Lucide deprecated `lucide-vue-next` upstream — its last release, `1.0.0`, carries
an npm deprecation notice pointing at `@lucide/vue` — so the old package no
longer receives new icons or fixes.

```bash
npm uninstall lucide-vue-next
npm install @lucide/vue
```

If your own code imports icons, update the specifier. The exported icon names
and their props are identical, so nothing else changes:

```diff
- import { ChevronDown } from 'lucide-vue-next'
+ import { ChevronDown } from '@lucide/vue'
```

`tailwind-merge` also widened to `^2.0.0 || ^3.0.0` in the same release, so the
package no longer forces a downgrade on apps already on `tailwind-merge` v3.
Install the major that matches your Tailwind CSS version: v2 for Tailwind CSS
v3, v3 for Tailwind CSS v4.

## Library development and verification

`bun.lock` is the lockfile of record for this repository. Use a frozen install
when checking out the library:

```bash
bun install --frozen-lockfile
npm test
```

`npm test` builds the ESM and CommonJS bundles and generated declarations,
checks the public styling types, then runs the Node component tests. The tests
cover default behavior, embedded layout, reactive class merging, toolbar slots,
loading/error/empty states, row selection, and pagination styling/events.

Useful individual commands:

```bash
bun run build       # Rebuild dist and TypeScript declarations.
npm run test:types  # Check the public type contract after a build.
node --test tests/*.test.mjs
bun run dev         # Watch and rebuild the library bundles.
```

`dist` and `node_modules` are generated and gitignored. Record pending changes
under `Unreleased` in [CHANGELOG.md](CHANGELOG.md).
Choose the version and release date when preparing a release, rather than
labeling unpublished changes as already available on npm.

## Related Packages

- [`@toniel/laravel-tanstack-pagination`](https://github.com/toniel/laravel-tanstack-pagination) - Core composables (required)
- [`@tanstack/vue-query`](https://tanstack.com/query/latest/docs/vue/overview) - Data fetching & caching
- [`@tanstack/vue-table`](https://tanstack.com/table/latest/docs/framework/vue/vue-table) - Table state management

## Show Your Support

If this package helped you, please consider:
- Starring the [GitHub repository](https://github.com/toniel/laravel-tanstack-datatable)
- [Reporting bugs](https://github.com/toniel/laravel-tanstack-datatable/issues)
- [Suggesting new features](https://github.com/toniel/laravel-tanstack-datatable/issues)
- [Contributing code](https://github.com/toniel/laravel-tanstack-datatable/pulls)

## 📄 License

[MIT](https://github.com/toniel/laravel-tanstack-datatable/blob/main/LICENSE) © [Toniel](https://github.com/toniel)

## 🤝 Contributing

Contributions, issues and feature requests are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

See [Library development and verification](#library-development-and-verification) for build and test commands.

## 🐛 Known Issues

Check the [GitHub Issues](https://github.com/toniel/laravel-tanstack-datatable/issues) page for known issues and feature requests.

## 📮 Contact

- GitHub: [@toniel](https://github.com/toniel)
- NPM: [@toniel](https://www.npmjs.com/~toniel)

## 🙏 Acknowledgments

Built with these amazing libraries:
- [Vue 3](https://vuejs.org/)
- [TanStack Query](https://tanstack.com/query/latest)
- [TanStack Table](https://tanstack.com/table/latest)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)

---

<div align="center">
  Made with ❤️ by <a href="https://github.com/toniel">Toniel</a>
</div>


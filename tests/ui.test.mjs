import assert from "node:assert/strict";
import test from "node:test";
import { createRenderer, h, nextTick, shallowRef } from "vue";
import { createColumnHelper } from "@tanstack/vue-table";
import { DataTable, DataTablePagination } from "../dist/index.mjs";

function mount(component, initialProps, slots) {
  const root = { tag: "root", children: [] };
  const props = shallowRef(initialProps);
  const remove = (node) => {
    if (!node.parent) return;
    const siblings = node.parent.children;
    siblings.splice(siblings.indexOf(node), 1);
    node.parent = null;
  };
  const insert = (node, parent, anchor = null) => {
    remove(node);
    const index = anchor ? parent.children.indexOf(anchor) : -1;
    parent.children.splice(index < 0 ? parent.children.length : index, 0, node);
    node.parent = parent;
  };
  const renderer = createRenderer({
    createElement: (tag) => ({ tag, props: {}, children: [] }),
    createText: (text) => ({ tag: "#text", text, children: [] }),
    createComment: (text) => ({ tag: "#comment", text, children: [] }),
    insert,
    remove,
    setText: (node, text) => {
      node.text = text;
    },
    setElementText: (node, text) => {
      node.text = text;
      node.children = [];
    },
    patchProp: (node, key, _previous, value) => {
      node.props[key] = value;
    },
    parentNode: (node) => node.parent,
    nextSibling: (node) =>
      node.parent?.children[node.parent.children.indexOf(node) + 1] ?? null,
    setScopeId: () => {},
    insertStaticContent: (text, parent, anchor) => {
      const node = { tag: "#static", text, children: [] };
      insert(node, parent, anchor);
      return [node, node];
    },
  });
  const app = renderer.createApp({
    render: () => h(component, props.value, slots),
  });
  app.mount(root);
  return {
    root,
    update: async (values) => {
      props.value = { ...props.value, ...values };
      await nextTick();
    },
    unmount: () => app.unmount(),
  };
}

function find(root, predicate) {
  if (predicate(root)) return root;
  for (const child of root.children) {
    const found = find(child, predicate);
    if (found) return found;
  }
}
const element = (root, tag) => find(root, (node) => node.tag === tag);
const marked = (root, name) =>
  find(root, (node) => node.props?.class?.split(" ").includes(name));
const text = (node) =>
  (node.tag === "#comment" ? "" : (node.text ?? "")) +
  node.children.map(text).join("");
const columns = [createColumnHelper().accessor("name", { header: "Name" })];
const data = [{ id: 1, name: "Library" }];
const pagination = {
  data,
  links: {},
  meta: {
    current_page: 1,
    last_page: 3,
    from: 1,
    to: 10,
    total: 30,
    per_page: 10,
  },
};

test("default styling, search, content, and accessible sorting remain available", (t) => {
  const changes = [];
  const view = mount(DataTable, {
    columns,
    data,
    sortBy: "name",
    sortDirection: "asc",
    onSortChange: (value) => changes.push(value),
  });
  t.after(view.unmount);
  assert.match(view.root.children[0].props.class, /\bp-4\b/);
  assert.ok(element(view.root, "input"));
  assert.match(text(view.root), /Library/);
  const th = element(view.root, "th");
  assert.equal(th.props["aria-sort"], "ascending");
  element(th, "button").props.onClick();
  assert.deepEqual(changes, ["name"]);
});

test("embedded mode removes the nested shell and hides an empty toolbar", async (t) => {
  const view = mount(DataTable, {
    columns,
    data,
    embedded: true,
    showSearch: false,
  });
  t.after(view.unmount);
  const root = view.root.children[0];
  assert.match(root.props.class, /\bp-0\b/);
  assert.doesNotMatch(root.props.class, /\bp-4\b/);
  const container = find(root, (node) =>
    node.props?.class?.split(" ").includes("rounded-none"),
  );
  assert.ok(container);
  assert.match(container.props.class, /\bborder-0\b/);
  assert.doesNotMatch(container.props.class, /\brounded-lg\b/);
  assert.equal(root.children.filter((node) => node.tag === "div").length, 1);
  await view.update({ showSearch: true });
  assert.ok(element(root, "input"));
});

test("custom classes override conflicts and update reactively without removing defaults", async (t) => {
  const view = mount(DataTable, {
    columns,
    data,
    ui: { root: ["p-0", { compact: true }], th: "px-2 text-xs", td: "p-2" },
  });
  t.after(view.unmount);
  assert.ok(marked(view.root, "compact"));
  assert.match(element(view.root, "th").props.class, /\bpx-2\b/);
  assert.doesNotMatch(element(view.root, "th").props.class, /\bpx-4\b/);
  assert.match(element(view.root, "td").props.class, /\bp-2\b/);
  assert.match(element(view.root, "td").props.class, /\balign-middle\b/);
  await view.update({ ui: { td: "p-6", root: "p-8" } });
  assert.match(element(view.root, "td").props.class, /\bp-6\b/);
  assert.match(view.root.children[0].props.class, /\bp-8\b/);
});

test("header and filter slots still render when search is hidden", (t) => {
  const view = mount(
    DataTable,
    { columns, data, showSearch: false, ui: { toolbar: "custom-toolbar" } },
    {
      filters: () => h("span", "Filter options"),
      header: () => h("button", "Add module"),
    },
  );
  t.after(view.unmount);
  assert.ok(marked(view.root, "custom-toolbar"));
  assert.match(text(view.root), /Filter options/);
  assert.match(text(view.root), /Add module/);
});

test("loading, errors, retry, and empty states can be styled", async (t) => {
  let retries = 0;
  const view = mount(DataTable, {
    columns,
    data: [],
    isLoading: true,
    showSearch: false,
    ui: {
      loading: "custom-loading",
      error: "custom-error",
      retryButton: "custom-retry",
      emptyCell: "custom-empty",
    },
    onRetry: () => retries++,
  });
  t.after(view.unmount);
  assert.equal(marked(view.root, "custom-loading").props.role, "status");
  await view.update({ isLoading: false, error: new Error("Unavailable") });
  assert.equal(marked(view.root, "custom-error").props.role, "alert");
  marked(view.root, "custom-retry").props.onClick();
  assert.equal(retries, 1);
  await view.update({ error: null });
  assert.ok(marked(view.root, "custom-empty"));
});

test("selected-row and per-row classes retain selection behavior", (t) => {
  const view = mount(DataTable, {
    columns,
    data,
    enableRowSelection: true,
    rowSelection: { 1: true },
    rowClassName: (row) => (row.id === 1 ? "per-row" : ""),
    ui: { tr: "custom-row", selectedRow: "bg-emerald-50" },
  });
  t.after(view.unmount);
  const row = marked(view.root, "per-row");
  assert.ok(row.props.class.includes("custom-row"));
  assert.match(row.props.class, /\bbg-emerald-50\b/);
  assert.doesNotMatch(row.props.class, /(^| )bg-blue-50( |$)/);
  assert.match(text(view.root), /1 items selected/);
});

test("DataTable forwards pagination styling and events", (t) => {
  const changes = [];
  const view = mount(DataTable, {
    columns,
    data,
    pagination,
    showSearch: false,
    paginationUi: {
      root: "custom-footer",
      pageButtonActive: "bg-indigo-700 text-white",
      perPageSelect: "custom-select",
    },
    onPageChange: (value) => changes.push(["page", value]),
    onPerPageChange: (value) => changes.push(["size", value]),
  });
  t.after(view.unmount);
  assert.ok(marked(view.root, "custom-footer"));
  const active = find(
    view.root,
    (node) => node.props?.["aria-current"] === "page",
  );
  assert.match(active.props.class, /\bbg-indigo-700\b/);
  assert.doesNotMatch(active.props.class, /\bbg-primary\/10\b/);
  const nextPage = find(
    view.root,
    (node) => node.props?.["aria-label"] === "Go to page 2",
  );
  nextPage.props.onClick();
  marked(view.root, "custom-select").props.onChange({
    target: { value: "25" },
  });
  assert.deepEqual(changes, [
    ["page", 2],
    ["size", 25],
  ]);
});

test("standalone pagination accepts ui overrides and keeps disabled boundaries", (t) => {
  const view = mount(DataTablePagination, {
    pagination,
    ui: {
      previousButton: "previous",
      nextButton: "next",
      pageButton: "rounded-lg",
    },
  });
  t.after(view.unmount);
  assert.equal(marked(view.root, "previous").props.disabled, true);
  assert.equal(marked(view.root, "next").props.disabled, false);
  assert.match(marked(view.root, "previous").props.class, /\brounded-lg\b/);
});

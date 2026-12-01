"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { slugify } from "@/lib/slug";

type ConditionRecord = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
  _count?: { products: number };
  products?: Array<{ productId: string }>;
};

type ProductRecord = {
  id: string;
  name: string;
  manufacturer: string | null;
  salts: string | null;
  categoryId: string | null;
  category: { id: string; name: string } | null;
};

type ConditionForm = {
  name: string;
  slug: string;
  imageUrl: string;
  sortOrder: number;
  isPublished: boolean;
  productIds: string[];
};

const emptyForm: ConditionForm = {
  name: "",
  slug: "",
  imageUrl: "",
  sortOrder: 0,
  isPublished: true,
  productIds: [],
};

export function ConditionsManager() {
  const [conditions, setConditions] = useState<ConditionRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [search, setSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editing, setEditing] = useState<ConditionRecord | null>(null);
  const [form, setForm] = useState<ConditionForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  async function load() {
    const [conditionRes, productRes] = await Promise.all([
      fetch("/api/admin/conditions"),
      fetch("/api/admin/products"),
    ]);
    if (!conditionRes.ok || !productRes.ok) {
      throw new Error("Could not load conditions and medicines.");
    }

    const [conditionData, productData] = await Promise.all([
      conditionRes.json() as Promise<ConditionRecord[]>,
      productRes.json() as Promise<ProductRecord[]>,
    ]);
    setConditions(conditionData);
    setProducts(productData);
  }

  useEffect(() => {
    void load()
      .catch((error: unknown) => setBanner(error instanceof Error ? error.message : "Could not load conditions."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return conditions.filter((condition) =>
      !query || condition.name.toLowerCase().includes(query) || condition.slug.includes(query),
    );
  }, [conditions, search]);

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    return products.filter((product) =>
      (categoryFilter === "all" ||
        (categoryFilter === "uncategorized" ? !product.categoryId : product.categoryId === categoryFilter)) &&
      (!query ||
        product.name.toLowerCase().includes(query) ||
        product.salts?.toLowerCase().includes(query) ||
        product.manufacturer?.toLowerCase().includes(query)),
    );
  }, [categoryFilter, products, productSearch]);

  const categories = useMemo(() => {
    const unique = new Map<string, string>();
    for (const product of products) {
      if (product.category) unique.set(product.category.id, product.category.name);
    }
    return Array.from(unique.entries()).sort((left, right) => left[1].localeCompare(right[1]));
  }, [products]);
  const assignedProducts = useMemo(
    () => products.filter((product) => form.productIds.includes(product.id)),
    [form.productIds, products],
  );
  const availableProducts = useMemo(
    () => filteredProducts.filter((product) => !form.productIds.includes(product.id)),
    [filteredProducts, form.productIds],
  );

  function openNew() {
    setEditing(null);
    setForm(emptyForm);
    setBanner(null);
  }

  async function openEdit(condition: ConditionRecord) {
    setBanner(null);
    setOpeningId(condition.id);
    try {
      const response = await fetch(`/api/admin/conditions/${condition.id}`);
      if (!response.ok) throw new Error("Could not load this condition.");
      const detail = (await response.json()) as ConditionRecord;
      setEditing(detail);
      setForm({
        name: detail.name,
        slug: detail.slug,
        imageUrl: detail.imageUrl ?? "",
        sortOrder: detail.sortOrder,
        isPublished: detail.isPublished,
        productIds: detail.products?.map((entry) => entry.productId) ?? [],
      });
    } catch (error) {
      setBanner(error instanceof Error ? error.message : "Could not load this condition.");
    } finally {
      setOpeningId(null);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      const response = await fetch(editing ? `/api/admin/conditions/${editing.id}` : "/api/admin/conditions", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
          imageUrl: form.imageUrl.trim() || null,
          sortOrder: form.sortOrder,
          isPublished: form.isPublished,
          productIds: form.productIds,
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || "Could not save condition.");
      }
      const message = editing ? "Condition updated." : "Condition created.";
      openNew();
      await load();
      setBanner(message);
    } catch (error) {
      setBanner(error instanceof Error ? error.message : "Could not save condition.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(condition: ConditionRecord) {
    if (!window.confirm(`Delete "${condition.name}"? Its medicine assignments will be removed; the medicines will remain.`)) return;
    setDeletingId(condition.id);
    setBanner(null);
    try {
      const response = await fetch(`/api/admin/conditions/${condition.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete condition.");
      await load();
      if (editing?.id === condition.id) openNew();
      setBanner(`Deleted ${condition.name}.`);
    } catch (error) {
      setBanner(error instanceof Error ? error.message : "Could not delete condition.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Conditions</h2>
        <p className="mt-1 text-sm text-gray-500">Manage therapy areas and the medicines shown on each public page.</p>
      </div>
      {banner ? <p role="status" className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm">{banner}</p> : null}
      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <section className="space-y-3">
          <div className="flex gap-2">
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search conditions" />
            <Button type="button" onClick={openNew}>Add</Button>
          </div>
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            {loading ? (
              <p className="px-4 py-6 text-sm text-gray-500">Loading conditions…</p>
            ) : filtered.length === 0 ? (
              <p className="px-4 py-6 text-sm text-gray-500">{search ? "No matching conditions." : "No conditions yet. Add one to get started."}</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {filtered.map((condition) => (
                  <li key={condition.id} className={`flex items-center gap-2 px-3 py-3 ${editing?.id === condition.id ? "bg-teal-50" : ""}`}>
                    <button
                      type="button"
                      onClick={() => void openEdit(condition)}
                      disabled={openingId !== null}
                      className="min-w-0 flex-1 rounded-md px-2 py-1 text-left hover:bg-gray-50 disabled:opacity-60"
                    >
                      <span className="block truncate font-medium text-gray-900">{condition.name}</span>
                      <span className="mt-0.5 block text-xs text-gray-500">
                        {condition._count?.products ?? 0} medicines · {condition.isPublished ? "Published" : "Hidden"}
                      </span>
                    </button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={deletingId === condition.id}
                      onClick={() => void remove(condition)}
                    >
                      {deletingId === condition.id ? "Deleting…" : "Delete"}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <form onSubmit={submit} className="space-y-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{editing ? `Edit ${editing.name}` : "Create a condition"}</h3>
              <p className="mt-1 text-sm text-gray-500">Use a clear name; assign medicines below.</p>
            </div>
            {editing ? <Button type="button" variant="outline" onClick={openNew}>New condition</Button> : null}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="condition-name" className="text-sm font-medium">Name</label>
              <Input
                id="condition-name"
                value={form.name}
                onChange={(event) => setForm((current) => ({
                  ...current,
                  name: event.target.value,
                  slug: editing ? current.slug : slugify(event.target.value),
                }))}
                required
                maxLength={160}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="condition-slug" className="text-sm font-medium">Slug</label>
              <Input id="condition-slug" value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: slugify(event.target.value) }))} required />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
            <div className="space-y-2">
              <label htmlFor="condition-image" className="text-sm font-medium">Image / icon URL</label>
              <Input id="condition-image" value={form.imageUrl} onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))} />
            </div>
            <div className="space-y-2">
              <label htmlFor="condition-order" className="text-sm font-medium">Sort order</label>
              <Input id="condition-order" type="number" min="0" value={form.sortOrder} onChange={(event) => setForm((current) => ({ ...current, sortOrder: Number(event.target.value) || 0 }))} />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={form.isPublished} onChange={(event) => setForm((current) => ({ ...current, isPublished: event.target.checked }))} />
            Published
          </label>

          <section className="space-y-4 border-t border-gray-100 pt-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-gray-900">Assigned medicines ({form.productIds.length})</h3>
                {form.productIds.length > 0 ? (
                  <Button type="button" variant="outline" size="sm" onClick={() => setForm((current) => ({ ...current, productIds: [] }))}>
                    Remove all
                  </Button>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-gray-500">Removing a medicine here only unlinks it from this condition; it stays in your catalog.</p>
            </div>
            {assignedProducts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-5 text-sm text-gray-500">
                No medicines assigned. Add them from the catalog below.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                {assignedProducts.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{product.name}</p>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {[product.category?.name, product.salts, product.manufacturer].filter(Boolean).join(" · ") || "No additional details"}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`Remove ${product.name} from this condition`}
                      onClick={() => setForm((current) => ({
                        ...current,
                        productIds: current.productIds.filter((id) => id !== product.id),
                      }))}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-3 border-t border-gray-100 pt-5">
            <div>
              <h3 className="font-semibold text-gray-900">Add from catalog</h3>
              <p className="mt-1 text-sm text-gray-500">Filter by category or search by medicine, composition, or manufacturer.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
              <Input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search medicines" />
              <select
                aria-label="Filter medicines by category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="all">All categories</option>
                <option value="uncategorized">Uncategorized</option>
                {categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-gray-500">{availableProducts.length} available of {filteredProducts.length} matching medicines</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={availableProducts.length === 0}
                onClick={() => setForm((current) => ({
                  ...current,
                  productIds: Array.from(new Set([...current.productIds, ...availableProducts.map((product) => product.id)])),
                }))}
              >
                Add all visible
              </Button>
            </div>
            <div className="max-h-64 overflow-y-auto rounded-lg border border-gray-200">
              {availableProducts.length === 0 ? (
                <p className="px-4 py-5 text-sm text-gray-500">
                  {filteredProducts.length === 0 ? "No medicines match these filters." : "All matching medicines are already assigned."}
                </p>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {availableProducts.map((product) => (
                    <li key={product.id} className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900">{product.name}</p>
                        <p className="mt-0.5 truncate text-xs text-gray-500">
                          {[product.category?.name, product.salts, product.manufacturer].filter(Boolean).join(" · ") || "No additional details"}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setForm((current) => ({
                          ...current,
                          productIds: current.productIds.includes(product.id)
                            ? current.productIds
                            : [...current.productIds, product.id],
                        }))}
                      >
                        Add
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
          <div className="sticky bottom-0 -mx-4 -mb-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:-mb-6 sm:px-6">
            <p className="text-xs text-gray-500">Changes apply when you save.</p>
            <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save condition"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/slug";

type ConditionRecord = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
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
};

type ConditionForm = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isPublished: boolean;
  productIds: string[];
};

const emptyForm: ConditionForm = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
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
  const [editing, setEditing] = useState<ConditionRecord | null>(null);
  const [form, setForm] = useState<ConditionForm>(emptyForm);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  async function load() {
    const [conditionRes, productRes] = await Promise.all([
      fetch("/api/admin/conditions"),
      fetch("/api/admin/products"),
    ]);
    if (conditionRes.ok) setConditions((await conditionRes.json()) as ConditionRecord[]);
    if (productRes.ok) setProducts((await productRes.json()) as ProductRecord[]);
  }

  useEffect(() => {
    void load();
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
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.salts?.toLowerCase().includes(query) ||
      product.manufacturer?.toLowerCase().includes(query),
    );
  }, [products, productSearch]);

  function openNew() {
    setEditing(null);
    setForm(emptyForm);
    setBanner(null);
  }

  async function openEdit(condition: ConditionRecord) {
    setBanner(null);
    const response = await fetch(`/api/admin/conditions/${condition.id}`);
    if (!response.ok) {
      setBanner("Could not load this condition.");
      return;
    }
    const detail = (await response.json()) as ConditionRecord;
    setEditing(detail);
    setForm({
      name: detail.name,
      slug: detail.slug,
      shortDescription: detail.shortDescription ?? "",
      description: detail.description ?? "",
      imageUrl: detail.imageUrl ?? "",
      sortOrder: detail.sortOrder,
      isPublished: detail.isPublished,
      productIds: detail.products?.map((entry) => entry.productId) ?? [],
    });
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
          shortDescription: form.shortDescription.trim() || null,
          description: form.description.trim() || null,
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
      await load();
      setBanner(editing ? "Condition updated." : "Condition created.");
      openNew();
    } catch (error) {
      setBanner(error instanceof Error ? error.message : "Could not save condition.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(condition: ConditionRecord) {
    if (!window.confirm(`Delete "${condition.name}"? Medicines will not be deleted.`)) return;
    const response = await fetch(`/api/admin/conditions/${condition.id}`, { method: "DELETE" });
    if (response.ok) {
      await load();
      if (editing?.id === condition.id) openNew();
    } else {
      setBanner("Could not delete condition.");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
      <section className="space-y-3">
        <div className="flex gap-2">
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search conditions" />
          <Button type="button" onClick={openNew}>Add</Button>
        </div>
        <div className="divide-y rounded-xl border bg-white">
          {filtered.map((condition) => (
            <button
              type="button"
              key={condition.id}
              onClick={() => void openEdit(condition)}
              className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-gray-50"
            >
              <span>
                <span className="block font-medium">{condition.name}</span>
                <span className="text-xs text-gray-500">{condition._count?.products ?? 0} medicines · {condition.isPublished ? "Published" : "Hidden"}</span>
              </span>
              <Button type="button" variant="outline" size="sm" onClick={(event) => { event.stopPropagation(); void remove(condition); }}>
                Delete
              </Button>
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={submit} className="space-y-5 rounded-xl border bg-white p-5">
        {banner ? <p className="rounded-md bg-gray-50 px-3 py-2 text-sm">{banner}</p> : null}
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
        <div className="grid gap-4 md:grid-cols-[1fr_120px]">
          <div className="space-y-2">
            <label htmlFor="condition-short" className="text-sm font-medium">Short description</label>
            <Textarea id="condition-short" value={form.shortDescription} onChange={(event) => setForm((current) => ({ ...current, shortDescription: event.target.value }))} maxLength={500} />
          </div>
          <div className="space-y-2">
            <label htmlFor="condition-order" className="text-sm font-medium">Sort order</label>
            <Input id="condition-order" type="number" min="0" value={form.sortOrder} onChange={(event) => setForm((current) => ({ ...current, sortOrder: Number(event.target.value) || 0 }))} />
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="condition-description" className="text-sm font-medium">Description</label>
          <Textarea id="condition-description" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
        </div>
        <div className="space-y-2">
          <label htmlFor="condition-image" className="text-sm font-medium">Image / icon URL</label>
          <Input id="condition-image" value={form.imageUrl} onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))} />
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.isPublished} onChange={(event) => setForm((current) => ({ ...current, isPublished: event.target.checked }))} />
          Published
        </label>

        <section className="space-y-3 border-t pt-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">Assigned medicines</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setForm((current) => ({
                ...current,
                productIds: Array.from(new Set([...current.productIds, ...filteredProducts.map((product) => product.id)])),
              }))}
            >
              Select filtered
            </Button>
          </div>
          <Input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search name, composition, or manufacturer" />
          <div className="max-h-72 overflow-y-auto rounded-md border">
            {filteredProducts.map((product) => (
              <label key={product.id} className="flex items-start gap-2 border-b px-3 py-2 text-sm last:border-b-0">
                <input
                  type="checkbox"
                  checked={form.productIds.includes(product.id)}
                  onChange={(event) => setForm((current) => ({
                    ...current,
                    productIds: event.target.checked
                      ? [...current.productIds, product.id]
                      : current.productIds.filter((id) => id !== product.id),
                  }))}
                  className="mt-1"
                />
                <span>
                  <span className="block font-medium">{product.name}</span>
                  <span className="text-xs text-gray-500">{[product.salts, product.manufacturer].filter(Boolean).join(" · ")}</span>
                </span>
              </label>
            ))}
          </div>
        </section>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save condition"}</Button>
      </form>
    </div>
  );
}

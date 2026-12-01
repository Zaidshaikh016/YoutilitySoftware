"use client";
import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { filterProducts, statusLabels } from "@/lib/product-display";
import type { Product } from "@/lib/schemas";
import { AppCard } from "./products";
export function ProductDirectory({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [platform, setPlatform] = useState("");
  const results = filterProducts(products, query, category, status, platform);
  return (
    <>
      <div className="directory-filters">
        <label className="search-field">
          <span className="sr-only">Search products</span>
          <Search size={19} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find your next everyday essential"
          />
        </label>
        <SlidersHorizontal
          className="filter-icon"
          size={18}
          aria-hidden="true"
        />
        <label>
          <span className="sr-only">Category</span>
          <select
            aria-label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {[...new Set(products.map((p) => p.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select
            aria-label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {[...new Set(products.map((p) => p.status))].map((s) => (
              <option value={s} key={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Platform</span>
          <select
            aria-label="Platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            <option value="">All platforms</option>
            <option value="android">Android</option>
            <option value="ios">iOS</option>
            <option value="web">Web</option>
          </select>
        </label>
      </div>
      <p className="results-count" role="status">
        {results.length} {results.length === 1 ? "product" : "products"}
      </p>
      {results.length ? (
        <div className="product-grid">
          {results.map((p) => (
            <AppCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No products found.</h2>
          <p>Try a different search or reset your filters.</p>
          <button
            className="button"
            onClick={() => {
              setQuery("");
              setCategory("");
              setStatus("");
              setPlatform("");
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </>
  );
}

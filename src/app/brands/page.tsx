// ============================================
// Chapter 19: Brand Management
// File: src/app/brands/page.tsx
// ============================================
//
// Brand listing page — shows all brands in the organization.
// Server Component that fetches brands from the database directly.

import { db, schema } from "@/db";
import Link from "next/link";

export default async function BrandsPage() {
  // Direct database query — no API call needed in Server Components
  const brands = await db.select().from(schema.brands);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ fontSize: "28px" }}>Brands</h1>
        <Link
          href="/brands/new"
          style={{
            padding: "8px 16px",
            backgroundColor: "#2563eb",
            color: "#fff",
            borderRadius: "6px",
            textDecoration: "none",
            fontSize: "14px",
          }}
        >
          + New Brand
        </Link>
      </div>

      {brands.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#666" }}>
          <p style={{ fontSize: "18px" }}>No brands yet</p>
          <p>Create your first brand to start generating content.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.id}`}
              style={{
                display: "block",
                padding: "20px",
                backgroundColor: "#111",
                border: "1px solid #222",
                borderRadius: "8px",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ fontSize: "18px", margin: "0 0 4px 0" }}>{brand.name}</h2>
                  <p style={{ color: "#888", margin: 0, fontSize: "14px" }}>
                    {brand.industry ?? "No industry"} | Tone: {brand.tone ?? "Not set"} | Audience: {brand.targetAudience ?? "Not set"}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  {(brand.platforms as string[] | null)?.map((p) => (
                    <span
                      key={p}
                      style={{
                        padding: "2px 8px",
                        backgroundColor: "#1a1a2e",
                        borderRadius: "4px",
                        fontSize: "12px",
                        color: "#888",
                      }}
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

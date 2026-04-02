// ============================================
// Chapter 19: Brand Management
// File: src/app/api/brands/route.ts
// ============================================
//
// API routes for brand CRUD operations.
// GET /api/brands — List all brands
// POST /api/brands — Create a new brand

import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

// GET /api/brands — List all brands
// In production, filter by authenticated user's org
export async function GET() {
  try {
    const brands = await db.select().from(schema.brands);
    return NextResponse.json({ brands });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to list brands" },
      { status: 500 }
    );
  }
}

// POST /api/brands — Create a new brand
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, industry, tone, targetAudience, platforms, orgId } = body;

    if (!name || !orgId) {
      return NextResponse.json(
        { error: "Name and orgId are required" },
        { status: 400 }
      );
    }

    const [brand] = await db
      .insert(schema.brands)
      .values({
        orgId,
        name,
        industry,
        tone,
        targetAudience,
        platforms,
      })
      .returning();

    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create brand" },
      { status: 500 }
    );
  }
}

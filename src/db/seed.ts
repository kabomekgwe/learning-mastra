// ============================================
// Chapter 17: Database Layer
// File: src/db/seed.ts
// ============================================
//
// Seeds the database with sample data.
// Usage: npx tsx src/db/seed.ts

import { db, schema } from "./index.js";

async function main() {
  console.log("Seeding database...\n");

  // Create sample organization
  const [org] = await db
    .insert(schema.organizations)
    .values({
      name: "FitPro Agency",
      slug: "fitpro",
      plan: "pro",
    })
    .returning();

  console.log(`✓ Organization: ${org!.name} (${org!.id})`);

  // Create sample user
  const [user] = await db
    .insert(schema.users)
    .values({
      email: "admin@fitpro.com",
      name: "Admin User",
      orgId: org!.id,
      role: "owner",
    })
    .returning();

  console.log(`✓ User: ${user!.name} (${user!.email})`);

  // Create sample brands
  const brandsData = [
    {
      orgId: org!.id,
      name: "FitPro",
      industry: "fitness",
      tone: "motivational",
      targetAudience: "Health-conscious millennials 25-35",
      platforms: ["instagram", "tiktok", "twitter"],
      preferredHashtags: ["#FitPro", "#AIFitness", "#SmartTraining"],
    },
    {
      orgId: org!.id,
      name: "NutriFuel",
      industry: "nutrition",
      tone: "educational",
      targetAudience: "Fitness enthusiasts interested in nutrition",
      platforms: ["instagram", "linkedin"],
      preferredHashtags: ["#NutriFuel", "#CleanEating", "#MacroFriendly"],
    },
  ];

  for (const brandData of brandsData) {
    const [brand] = await db.insert(schema.brands).values(brandData).returning();
    console.log(`✓ Brand: ${brand!.name}`);
  }

  console.log("\n✅ Database seeded successfully!");
  process.exit(0);
}

main().catch((error) => {
  console.error("Seed error:", error);
  process.exit(1);
});

// Copies all course content from data/ into MongoDB.
// Usage: put MONGODB_URI=... in .env.local, then run:  npm run db:seed
import { existsSync } from "node:fs";
import { MongoClient } from "mongodb";
import { levels, banks } from "@data/levels";
import { toDocuments } from "@/lib/content/documents";
import { seedDatabase, type SeedDb } from "@/lib/content/seed";

async function main(uri: string) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15_000 });
  try {
    await client.connect();
    const db = client.db();
    console.log(`Connected. Writing course content to database "${db.databaseName}" …`);
    const counts = await seedDatabase(db as unknown as SeedDb, toDocuments(levels, banks));
    for (const [name, n] of Object.entries(counts)) console.log(`  ${name.padEnd(14)} ${n}`);
    console.log("Done.");
  } catch (e) {
    console.error("Could not seed the database:", (e as Error).message);
    console.error("Check the user name and password in MONGODB_URI, and that Network Access allows your IP (or 0.0.0.0/0).");
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Create .env.local with:\n  MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/rsa");
  process.exit(1);
}
void main(uri);

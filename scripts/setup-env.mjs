import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const ensureFile = (targetName, sourceName) => {
  const target = resolve(root, targetName);
  const source = resolve(root, sourceName);

  if (existsSync(target)) {
    console.log(`skip: ${targetName} already exists`);
    return;
  }

  copyFileSync(source, target);
  console.log(`created: ${targetName} from ${sourceName}`);
};

ensureFile(".env.local", ".env.example");
ensureFile(".env.mcp.local", ".env.mcp.example");

console.log("\nFill in values from Supabase Dashboard, then restart dev server / Cursor MCP.");

// Checks the content files without building. Run with: npm run check
import { loadContent, report } from "./content.mjs";
try {
  if (!(await report(await loadContent()))) process.exit(1);
  console.log("Everything in /content looks right.");
} catch (e) { console.error(e.message); process.exit(1); }

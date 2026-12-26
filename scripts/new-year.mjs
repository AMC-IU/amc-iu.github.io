// Moves the current board into "past boards" and starts an empty one.
// Run with: npm run new-year -- 2027–2028
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./content.mjs";

export function rollOver(team, past, year) {
  const m = /^(\d{4})\s*[-–]\s*(\d{4})$/.exec(year ?? "");
  if (!m || Number(m[2]) !== Number(m[1]) + 1) throw new Error("Give the new school year, for example: npm run new-year -- 2027-2028");
  const label = `${m[1]}–${m[2]}`;
  if (label === team.year || past.boards.some((b) => b.year === label)) throw new Error(`${label} is already on the site.`);
  // Phone numbers are left behind: people who have moved on shouldn't keep getting calls
  const keep = ({ name, linkedin, detail }) => ({ name, linkedin, detail });
  const groups = team.groups
    .map((g) => ({ ...g, members: (g.members ?? []).filter((p) => p.name !== "To be announced").map(keep) }))
    .filter((g) => g.members.length);
  const presidents = team.presidents.filter((p) => p.name !== "To be announced").map((p) => ({ ...keep(p), detail: [p.role, p.detail].filter(Boolean).join(", ") }));
  return {
    past: { boards: [{ year: team.year, groups: [{ title: "Presidents", role: "", wide: true, members: presidents }, ...groups].filter((g) => g.members.length) }, ...past.boards] },
    team: {
      year: label,
      presidents: team.presidents.map((p) => ({ name: "To be announced", role: p.role, detail: "", linkedin: "", photo: "" })),
      groups: team.groups.map((g) => ({ ...g, members: [] })),
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const file = (n) => path.join(ROOT, "content", n + ".json");
  const read = async (n) => JSON.parse(await readFile(file(n), "utf8"));
  try {
    const next = rollOver(await read("team"), await read("past-boards"), process.argv[2]);
    await writeFile(file("team"), JSON.stringify(next.team, null, 2) + "\n");
    await writeFile(file("past-boards"), JSON.stringify(next.past, null, 2) + "\n");
    console.log(`Archived the old board. Now add the ${next.team.year} names to content/team.json.`);
  } catch (e) { console.error(e.message); process.exit(1); }
}

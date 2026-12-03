// Fails when a production dependency uses a license outside the allowlist.
import { execSync } from "node:child_process";

const allowed = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "0BSD"]);
const report = JSON.parse(execSync("pnpm -r licenses list --prod --json", { encoding: "utf8" }));
const licenses = Object.keys(report);
if (licenses.length === 0) throw new Error("No licenses reported; the check is not seeing any dependencies.");
const bad = licenses.filter((l) => !allowed.has(l));
for (const l of bad) console.error(`${l}: ${report[l].map((p) => p.name).join(", ")}`);
if (bad.length) process.exit(1);
console.log(`Production licenses allowed: ${licenses.join(", ")}`);

// Decides, per asset, whether it may be committed. Rules live in packages/assets/licenses.json so the owner can
// change a decision without touching code. First matching rule wins.
import { readFileSync } from "node:fs";

export function loadLicenses(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

const matches = (rule, asset) =>
  Object.entries(rule.match ?? {}).every(([key, expected]) =>
    Array.isArray(expected) ? expected.includes(asset[key]) : asset[key] === expected,
  );

/** @returns {{license: string, redistributable: boolean, restrictions: string, rule: string}} */
export function licenseFor(licenses, asset) {
  const rule = licenses.rules.find((r) => matches(r, asset));
  if (!rule) return { ...licenses.fallback, rule: "fallback" };
  return {
    license: rule.license,
    redistributable: rule.redistributable,
    restrictions: rule.restrictions,
    rule: rule.id,
  };
}

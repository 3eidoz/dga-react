// Packs the built packages and installs them into a throwaway Next.js App Router app.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const react = process.env.REACT_VERSION ?? "19";
const dir = mkdtempSync(join(tmpdir(), "msh-smoke-"));
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });

for (const pkg of ["tokens", "styles", "components"])
  run("corepack", ["pnpm", "pack", "--pack-destination", dir], resolve("packages", pkg));
const tarballs = Object.fromEntries(
  readdirSync(dir).map((f) => [`@mashrabiya-ui/${f.split("-")[2]}`, `file:../${f}`]),
);

const app = join(dir, "app");
mkdirSync(join(app, "app"), { recursive: true });
writeFileSync(
  join(app, "package.json"),
  JSON.stringify({
    name: "smoke",
    private: true,
    dependencies: { ...tarballs, next: "16.4.6", react: `^${react}`, "react-dom": `^${react}` },
    devDependencies: {
      typescript: "6.0.3",
      "@types/react": `^${react}`,
      "@types/react-dom": `^${react}`,
      "@types/node": "^24",
    },
    overrides: tarballs,
  }),
);
writeFileSync(
  join(app, "app/layout.tsx"),
  `import "@mashrabiya-ui/styles/index.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
`,
);
// A Server Component importing both a server-safe and two client components.
writeFileSync(
  join(app, "app/page.tsx"),
  `import { Accordion, AccordionItem, Alert, BreadcrumbItem, Breadcrumbs, Button, Card, CardContent, CardTitle, Checkbox, CheckboxGroup, DropdownInput, DropdownItem, Link, Radio, RadioGroup, Tag, Textarea, TextInput } from "@mashrabiya-ui/components";
export default function Page() {
  return <main><Alert title="تنبيه من الخادم">محتوى</Alert><TextInput label="الاسم" /><Textarea label="الوصف" /><DropdownInput label="المدينة" placeholder="اختر"><DropdownItem id="a">الرياض</DropdownItem></DropdownInput><RadioGroup label="الاستلام"><Radio value="sms">رسالة</Radio></RadioGroup><CheckboxGroup label="القنوات"><Checkbox value="sms">رسالة</Checkbox></CheckboxGroup><Breadcrumbs label="مسار التصفح"><BreadcrumbItem href="/">الرئيسية</BreadcrumbItem><BreadcrumbItem>الخدمة</BreadcrumbItem></Breadcrumbs><Accordion><AccordionItem id="a" level={2} title="سؤال">جواب</AccordionItem></Accordion><Card><CardContent><CardTitle level={2}>خدمة</CardTitle></CardContent></Card><Tag tone="success">مقبول</Tag><Link href="/terms">الشروط</Link><Button type="submit">إرسال</Button></main>;
}
`,
);
run("npm", ["install", "--no-audit", "--no-fund", "--ignore-scripts"], app);
run("npx", ["next", "build"], app);

const { readFileSync } = await import("node:fs");
const html = readFileSync(join(app, ".next/server/app/index.html"), "utf8");
for (const expected of [
  "msh-alert",
  "msh-field__input",
  "msh-field__textarea",
  "msh-link",
  "msh-tag",
  "msh-card",
  "msh-breadcrumbs",
  "msh-accordion__trigger",
  "msh-checkbox__control",
  "msh-checkbox-group",
  "msh-radio-group",
  "msh-dropdown__trigger",
  "msh-button",
  "تنبيه من الخادم",
]) {
  if (!html.includes(expected)) throw new Error(`Prerendered HTML is missing ${expected}`);
}
console.log(`\nSmoke test passed with React ${react}: ${app}`);

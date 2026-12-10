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
// A Server Component importing server-safe components and client components, including the overlay triggers and the
// navigation parts that have a client island (header menu button, tabs, contents spy). Function children cannot
// cross the server boundary, so the overlays get plain children here.
writeFileSync(
  join(app, "app/page.tsx"),
  `import { Accordion, AccordionItem, Alert, BreadcrumbItem, Breadcrumbs, Button, Card, CardContent, CardTitle, Checkbox, CheckboxGroup, DropdownInput, DropdownItem, DropdownMenu, DropdownMenuItem, Footer, FooterGroup, FooterLegal, FooterNav, Link, MashrabiyaProvider, Modal, NavigationDrawer, NavigationDrawerLink, NavigationDrawerNav, NavigationHeader, NavigationHeaderLink, Notification, Pagination, DatePicker, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, ProgressBar, ProgressIndicator, ProgressIndicatorStep, RadialStepper, Radio, Rating, Icon, RatingDisplay, SearchBox, SearchBoxWithSuggestions, RadioGroup, SecondNavigationHeader, SecondNavigationHeaderLink, SkipLink, SlideoutMenu, SlideoutMenuGroup, SlideoutMenuItem, Tab, TabList, TabPanel, Tabs, Tag, TableOfContents, TableOfContentsSpy, type TableOfContentsItem, Textarea, TextInput, ToastProvider, Tooltip } from "@mashrabiya-ui/components";
const toc: TableOfContentsItem[] = [{ href: "#a", label: "القسم", level: 1 }];
export default function Page() {
  return <MashrabiyaProvider locale="ar-SA"><SkipLink href="#main">تخطَّ إلى المحتوى</SkipLink><NavigationHeader label="رئيسية" menuLabel="القائمة" logo={<a href="/">الشعار</a>}><NavigationHeaderLink href="/" current>الرئيسية</NavigationHeaderLink></NavigationHeader><SecondNavigationHeader label="فرعية"><SecondNavigationHeaderLink href="/a">رابط</SecondNavigationHeaderLink></SecondNavigationHeader><main id="main" tabIndex={-1}><Alert title="تنبيه من الخادم">محتوى</Alert><TextInput label="الاسم" /><Textarea label="الوصف" /><DropdownInput label="المدينة" placeholder="اختر"><DropdownItem id="a">الرياض</DropdownItem></DropdownInput><RadioGroup label="الاستلام"><Radio value="sms">رسالة</Radio></RadioGroup><CheckboxGroup label="القنوات"><Checkbox value="sms">رسالة</Checkbox></CheckboxGroup><Breadcrumbs label="مسار التصفح"><BreadcrumbItem href="/">الرئيسية</BreadcrumbItem><BreadcrumbItem>الخدمة</BreadcrumbItem></Breadcrumbs><Accordion><AccordionItem id="a" level={2} title="سؤال">جواب</AccordionItem></Accordion><ToastProvider regionLabel="الإشعارات" closeLabel="إغلاق"><span /></ToastProvider><Notification tone="warning" lead="مهم:" toneLabel="تحذير">رسالة من الخادم</Notification><Card><CardContent><CardTitle level={2}>خدمة</CardTitle></CardContent></Card><Tag tone="success">مقبول</Tag><ProgressBar label="رفع الملف" value={40} valueText="٤٠٪" /><ProgressIndicator label="الخطوات"><ProgressIndicatorStep title="الأولى" status="completed" statusLabel="مكتملة" /><ProgressIndicatorStep title="الثانية" status="current" statusLabel="الحالية" /></ProgressIndicator><DatePicker label="تاريخ" calendarButtonLabel="فتح التقويم" defaultValue="2026-12-09" calendar="islamic-umalqura" /><Table caption="الطلبات" scrollLabel="الطلبات، قابلة للتمرير"><TableHead><TableRow><TableHeaderCell sort="none" sortHref="?s=1">الرقم</TableHeaderCell></TableRow></TableHead><TableBody><TableRow><TableCell>١</TableCell></TableRow></TableBody></Table><SearchBoxWithSuggestions label="ابحث" clearLabel="مسح" submitLabel="بحث" name="q2" suggestions={["أ"]} /><SearchBox label="ابحث" clearLabel="مسح" submitLabel="بحث" name="q" action="/search" /><Rating label="قيّم" name="r" starLabel="{value} من {max}" /><Icon icon={{ width: 24, height: 24, paths: [{ d: "M0 0h24v24H0z" }] }} /><RatingDisplay value={3.5} label="٣٫٥ من ٥" /><RadialStepper current={2} total={4} progressText="٢ من ٤" title="المستندات" /><Link href="/terms">الشروط</Link><Button type="submit">إرسال</Button><Tooltip content="تلميح"><Button>مع تلميح</Button></Tooltip><DropdownMenu aria-label="إجراءات" trigger={<Button>قائمة</Button>}><DropdownMenuItem id="e">تعديل</DropdownMenuItem></DropdownMenu><Modal title="نافذة" closeLabel="إغلاق" trigger={<Button>فتح نافذة</Button>}>نص</Modal><NavigationDrawer label="قائمة الموقع" navLabel="الموقع" closeLabel="إغلاق" trigger={<Button>فتح الدرج</Button>}><NavigationDrawerLink href="/">الرئيسية</NavigationDrawerLink></NavigationDrawer><NavigationDrawerNav label="جانبية"><NavigationDrawerLink href="/">الرئيسية</NavigationDrawerLink></NavigationDrawerNav><SlideoutMenu title="خيارات" closeLabel="إغلاق" trigger={<Button>فتح اللوحة</Button>}><SlideoutMenuGroup label="ترتيب"><SlideoutMenuItem href="/s">الاسم</SlideoutMenuItem></SlideoutMenuGroup></SlideoutMenu><Tabs><TabList aria-label="تبويبات"><Tab id="t1">الأول</Tab><Tab id="t2">الثاني</Tab></TabList><TabPanel id="t1">محتوى الأول</TabPanel><TabPanel id="t2">محتوى الثاني</TabPanel></Tabs><TableOfContents items={toc} label="في هذه الصفحة" /><TableOfContentsSpy items={toc} label="تتبع" /><Pagination page={2} totalPages={5} label="الصفحات" previousLabel="السابق" nextLabel="التالي" getHref={(n: number) => "/p/" + n} /></main><Footer><FooterNav label="روابط الموقع"><FooterGroup title="الخدمات"><Link href="/x">رابط</Link></FooterGroup></FooterNav><FooterLegal caption="جميع الحقوق" /></Footer></MashrabiyaProvider>;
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
  "msh-progress__track",
  "msh-steps__step",
  "msh-radial__arc",
  "msh-datepicker__trigger",
  "msh-notification__row",
  "msh-icon",
  "msh-search__field",
  "msh-rating__star",
  "msh-rating-display__fill",
  "msh-table__sort",
  "msh-card",
  "msh-breadcrumbs",
  "msh-accordion__trigger",
  "msh-checkbox__control",
  "msh-checkbox-group",
  "msh-radio-group",
  "msh-dropdown__trigger",
  "msh-button",
  "msh-skip-link",
  "msh-nav-header__toggle",
  "msh-second-nav",
  "msh-nav-drawer__nav",
  "msh-tabs__tab",
  "msh-toc",
  "msh-pagination",
  "msh-footer",
  "msh-overlay-root",
  "تخطَّ إلى المحتوى",
  "تنبيه من الخادم",
]) {
  if (!html.includes(expected)) throw new Error(`Prerendered HTML is missing ${expected}`);
}
console.log(`\nSmoke test passed with React ${react}: ${app}`);

// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Accordion,
  AccordionItem,
  Card,
  CardContent,
  CardTitle,
  Alert,
  Button,
  Checkbox,
  CheckboxGroup,
  DropdownInput,
  DropdownItem,
  Link,
  Radio,
  RadioGroup,
  Tag,
  Textarea,
  TextInput,
} from "../src/index.js";

describe("server rendering", () => {
  it("renders without a DOM and produces stable markup", () => {
    const page = () => (
      <div dir="rtl" lang="ar">
        <Alert title="تنبيه" />
        <TextInput label="الاسم" description="كما في الهوية" />
        <Button>متابعة</Button>
        <Textarea label="الوصف" />
        <DropdownInput label="المدينة" placeholder="اختر">
          <DropdownItem id="a">الرياض</DropdownItem>
        </DropdownInput>
        <RadioGroup label="الاستلام">
          <Radio value="sms">رسالة</Radio>
        </RadioGroup>
        <CheckboxGroup label="القنوات">
          <Checkbox value="sms">رسالة</Checkbox>
        </CheckboxGroup>
        <Link href="/terms">الشروط</Link>
        <Tag tone="success">مقبول</Tag>
        <Accordion defaultExpandedKeys={["a"]}>
          <AccordionItem id="a" level={3} title="كيف أجدد التصريح؟">
            من صفحة الخدمة.
          </AccordionItem>
        </Accordion>
        <Card effect="stroke">
          <CardContent>
            <CardTitle level={3}>تجديد التصريح</CardTitle>
          </CardContent>
        </Card>
      </div>
    );
    expect(typeof window).toBe("undefined");
    const html = renderToString(page());
    expect(html).toContain("msh-field__input");
    expect(html).toContain("msh-field__textarea");
    expect(html).toContain("msh-dropdown__trigger");
    expect(html).toContain("msh-radio__control");
    expect(html).toContain('data-tone="success"');
    expect(html).toContain("<h3");
    expect(html).toContain("msh-accordion__trigger");
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('data-effect="stroke"');
    expect(html).toContain("msh-checkbox__control");
    expect(html).toContain('href="/terms"');
    expect(renderToString(page())).toBe(html);
  });
});

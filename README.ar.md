# Mashrabiya UI (مشربية)

مكوّنات React غير رسمية متوافقة مع نظام التصميم «كود المنصات» الصادر عن هيئة الحكومة الرقمية.

**هذا المشروع غير تابع لهيئة الحكومة الرقمية، ولا معتمد منها، ولا تتولى صيانته.**
**غير منشور على npm.** الإصدارات التجريبية مرفقة ملفاتٍ مضغوطة في [إصدارات GitHub](https://github.com/3eidoz/mashrabiya-ui/releases)، وطريقة التثبيت في README.md. القرارات المفتوحة، ومنها طلب الإذن من الهيئة، في [docs/implementation-status.md](docs/implementation-status.md).

الحالة: نموذج أولي للتحقق من البنية، ويشمل رموز التصميم ومكوّنات الزر وحقل الإدخال ومنطقة النص ومربع الاختيار وزر الاختيار والقائمة المنسدلة والوسم والبطاقة والأكورديون ومسار التصفح والرابط والتنبيه.

## التشغيل

```bash
corepack pnpm install
corepack pnpm build
corepack pnpm check
corepack pnpm storybook
```

## الاستخدام

```tsx
import "@mashrabiya-ui/styles/index.css";
import { Alert, Button, TextInput } from "@mashrabiya-ui/components";
```

حدّد `lang` و`dir` في المستند. لا توجد نصوص مدمجة داخل المكوّنات، وكل نص يُمرَّر خاصية.
خط IBM Plex Sans Arabic غير مضمّن، ويحمّله تطبيقك.

## الترخيص

رخصة MIT تغطي الشيفرة فقط. اقرأ ملف [NOTICE](NOTICE).

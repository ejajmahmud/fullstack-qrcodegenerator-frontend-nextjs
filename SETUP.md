# إعداد نظام QR Code Generator مع التتبع

## المتطلبات الأساسية

1. Node.js (الإصدار 16 أو أحدث)
2. npm أو yarn
3. حساب Google Cloud مع تفعيل Google Sheets API
4. Google Sheet للتخزين

## إعداد البيئة

### 1. إعداد Google Sheets API

1. انتقل إلى [Google Cloud Console](https://console.cloud.google.com/)
2. أنشئ مشروع جديد أو اختر مشروع موجود
3. فعّل Google Sheets API
4. أنشئ Service Account وحمّل ملف JSON
5. شارك Google Sheet مع البريد الإلكتروني للـ Service Account

### 2. إعداد متغيرات البيئة

أنشئ ملف `.env.local` في جذر المشروع:

```env
# NextAuth.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password

# Google Sheets API
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----"
GOOGLE_SHEET_ID=your-google-sheet-id
```

### 3. إعداد Google Sheet

أنشئ Google Sheet جديد مع الأعمدة التالية في الصف الأول:

| A   | B    | C       | D          | E      | F            |
| --- | ---- | ------- | ---------- | ------ | ------------ |
| ID  | Type | Content | Created At | Clicks | Last Clicked |

## التثبيت والتشغيل

```bash
# تثبيت التبعيات
npm install

# تشغيل خادم التطوير
npm run dev
```

## الميزات الجديدة

### 1. نظام المصادقة

- مصادقة بمستخدم واحد وكلمة مرور
- حماية لوحة الإدارة
- جلسات آمنة باستخدام NextAuth.js

### 2. تتبع أكواد QR

- حفظ أكواد QR في Google Sheets
- تتبع عدد النقرات لكل كود
- تسجيل تاريخ آخر نقرة
- إحصائيات شاملة

### 3. لوحة الإدارة

- عرض جميع أكواد QR المحفوظة
- إحصائيات (إجمالي الأكواد، النقرات، نقرات اليوم)
- جدول تفصيلي بالبيانات

### 4. صفحات التتبع

- رابط فريد لكل كود QR
- تتبع تلقائي للنقرات
- إعادة توجيه ذكية حسب نوع المحتوى

## استخدام النظام

### إنشاء كود QR جديد

1. ادخل النص أو البيانات في الصفحة الرئيسية
2. اضغط على زر "حفظ QR" (الزر الأخضر)
3. سيتم إنشاء رابط تتبع فريد للكود

### الوصول للوحة الإدارة

1. اضغط على زر "لوحة الإدارة" في الصفحة الرئيسية
2. سجل الدخول باستخدام اسم المستخدم وكلمة المرور
3. اعرض الإحصائيات وجميع أكواد QR

### تتبع النقرات

- عندما يتم مسح كود QR، سيتم توجيه المستخدم لصفحة التتبع
- يتم تسجيل النقرة تلقائياً
- يتم إعادة توجيه المستخدم للمحتوى الأصلي

## هيكل المشروع

```
├── pages/
│   ├── api/
│   │   ├── auth/[...nextauth].ts    # إعداد NextAuth
│   │   ├── qr-codes.ts              # جلب أكواد QR
│   │   ├── save-qr.ts               # حفظ كود QR جديد
│   │   └── track-click.ts           # تتبع النقرات
│   ├── auth/signin.tsx              # صفحة تسجيل الدخول
│   ├── admin.tsx                    # لوحة الإدارة
│   ├── qr/[id].tsx                  # صفحة تتبع QR
│   └── index.tsx                    # الصفحة الرئيسية
├── lib/
│   └── googleSheets.ts              # وظائف Google Sheets API
└── components/
    └── common/wrappers/qrcodeDisplay/
        ├── qrCode.tsx               # مكون QR الرئيسي
        └── downloadButton.tsx       # أزرار التحميل والحفظ
```

## الأمان

- كلمات المرور محمية بـ bcrypt
- جلسات آمنة مع JWT
- حماية جميع API endpoints
- متغيرات البيئة الحساسة منفصلة

## استكشاف الأخطاء

### خطأ في Google Sheets API

- تأكد من صحة Service Account credentials
- تأكد من مشاركة الـ Sheet مع Service Account
- تحقق من تفعيل Google Sheets API

### خطأ في المصادقة

- تأكد من صحة NEXTAUTH_SECRET
- تحقق من اسم المستخدم وكلمة المرور في متغيرات البيئة

### مشاكل في التتبع

- تأكد من صحة GOOGLE_SHEET_ID
- تحقق من وجود الأعمدة المطلوبة في الـ Sheet

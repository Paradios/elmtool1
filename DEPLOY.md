# 🚀 دليل النشر — ELM Project Tracker

---

## الطريقة ١: رفع ZIP يدوياً (الأسرع) ⭐

هذه الطريقة لا تحتاج Git ولا أي أدوات. فقط متصفح.

### الخطوات:

1. **ضغط المشروع كـ ZIP:**
   - على Mac: كلك يمين على مجلد `project-tracker` → **Compress**
   - أو من Terminal:
     ```bash
     cd "/Users/mhd/Desktop/elm tool 1"
     zip -r elmtool.zip project-tracker/ -x "project-tracker/.git/*" "project-tracker/_infrastructure/*" "project-tracker/.DS_Store"
     ```

2. **ادخل لوحة تحكم Hostinger (hPanel):**
   - اذهب إلى **Files → File Manager**
   - ادخل مجلد `/public_html`

3. **⚠️ احذف أي ملفات موجودة** في `/public_html` (Hostinger يضع ملفات افتراضية)

4. **ارفع ملف الـ ZIP:**
   - اضغط **Upload** في الأعلى
   - اختر ملف `elmtool.zip`
   - انتظر حتى يكتمل الرفع

5. **فك الضغط:**
   - كلك يمين على الملف → **Extract**
   - اختر `/public_html` كوجهة

6. **⚠️ مهم — نقل الملفات لجذر المجلد:**
   - بعد الاستخراج ستجد مجلد `project-tracker/` داخل `/public_html`
   - يجب **نقل كل محتوياته** إلى `/public_html` مباشرة
   - أو فك الضغط محلياً أولاً ثم أعد ضغط **المحتويات فقط** بدون مجلد أب:
     ```bash
     cd "/Users/mhd/Desktop/elm tool 1/project-tracker"
     zip -r ~/Desktop/elmtool-deploy.zip . -x ".git/*" "_infrastructure/*" ".DS_Store"
     ```
   - هكذا عند الاستخراج يكون `index.html` مباشرة في `/public_html`

7. **تحقق من الهيكل النهائي:**
   ```
   /public_html/
   ├── index.html          ← الصفحة الرئيسية
   ├── app.js
   ├── styles.css
   ├── config.js
   ├── minister.js
   ├── minister.css
   ├── minister.html       ← (اختياري، backup)
   ├── .htaccess            ← إعدادات Apache
   └── minister/
       └── index.html       ← لوحة الوزير
   ```

8. **افتح الموقع:** `https://elm.sy-sy.com` ← يجب أن يعمل!

### لتحديث الموقع لاحقاً:
- ارفع الملفات المعدلة فقط واستبدلها (Overwrite)

---

## الطريقة ٢: النشر عبر Git (للتحديثات المستمرة)

### أ. إعداد GitHub (مرة واحدة)

1. **سجل دخول GitHub من Terminal:**
   - الطريقة الأسهل — استخدم **GitHub CLI**:
     ```bash
     brew install gh
     gh auth login
     ```
     اختر: GitHub.com → HTTPS → Login with browser
   
   - أو استخدم **Personal Access Token**:
     - اذهب إلى https://github.com/settings/tokens
     - اضغط **Generate new token (classic)**
     - فعّل صلاحية **repo** فقط
     - انسخ التوكن

2. **ادفع الكود إلى GitHub:**
   ```bash
   cd "/Users/mhd/Desktop/elm tool 1/project-tracker"
   git push -u origin main
   ```
   - إذا طلب **Username**: اكتب `Paradios`
   - إذا طلب **Password**: الصق **التوكن** (وليس كلمة مرور GitHub)

3. **تحقق:** افتح https://github.com/Paradios/elmtool1 — ملفاتك يجب أن تظهر

### ب. ربط Hostinger بـ GitHub

1. في **hPanel** → **Advanced → Git**
2. الصق رابط الريبو: `https://github.com/Paradios/elmtool1.git`
3. **Branch:** `main`
4. **Install Path:** ⚠️ **اتركه فارغاً** ← هذا مهم جداً! يعني النشر مباشرة في `/public_html`
5. اضغط **Create**
6. ⚠️ مجلد `/public_html` **يجب أن يكون فارغاً** قبل أول نشر

### ج. لتحديث الموقع لاحقاً:

```bash
cd "/Users/mhd/Desktop/elm tool 1/project-tracker"
git add .
git commit -m "وصف التعديل"
git push
```

ثم في hPanel → Git → اضغط **Pull**

---

## إعدادات Supabase (مطلوبة لتفعيل تسجيل الدخول)

### ١. إعدادات المصادقة (Auth)

اذهب إلى: **Supabase Dashboard → Authentication → URL Configuration**

| الإعداد | القيمة |
|---------|--------|
| **Site URL** | `https://elm.sy-sy.com` |
| **Additional Redirect URLs** | أضف الروابط التالية: |

```
https://elm.sy-sy.com/
https://elm.sy-sy.com/minister/
```

### ٢. إعدادات البريد الإلكتروني (Email Templates)

اذهب إلى: **Authentication → Email Templates**

- في قالب **Magic Link**، تأكد أن رابط الـ redirect يشير إلى:
  ```
  {{ .SiteURL }}
  ```

### ٣. التحقق من config.js

ملف `config.js` في مشروعك يجب أن يحتوي فقط على:

```javascript
window.SUPABASE_CONFIG = {
    url: "https://kubttmoklbmkzrtuhmdy.supabase.co",
    anonKey: "eyJhbGci..."   // ← المفتاح العام فقط (anon key)
};
```

⚠️ **لا تضع `service_role` key أبداً في الملفات العامة!**

### ٤. تطبيق Migrations (إذا لم تطبقها مسبقاً)

الملفات موجودة في `_infrastructure/supabase/`. طبقها بالترتيب:

```
001_schema.sql
002_rls.sql
003_feature_batches_schema.sql
...حتى...
012_fix_add_team_member_by_email.sql
```

في **Supabase Dashboard → SQL Editor** → الصق كل ملف وشغله بالترتيب.

---

## إعدادات Hostinger (بعد النشر)

### ١. تفعيل SSL

- **hPanel → Security → SSL**
- فعّل SSL لـ `elm.sy-sy.com`
- انتظر ٥-١٠ دقائق حتى يتفعل

### ٢. التحقق

بعد اكتمال كل شيء، جرب:

| الرابط | المتوقع |
|--------|---------|
| `https://elm.sy-sy.com` | الصفحة الرئيسية + شاشة تسجيل الدخول |
| `https://elm.sy-sy.com/minister/` | لوحة الوزير + شاشة تسجيل الدخول |
| `https://elm.sy-sy.com/config.js` | يعرض إعدادات Supabase (طبيعي) |
| `https://elm.sy-sy.com/_infrastructure/` | **ممنوع (403)** ← هذا صحيح |

---

## ❓ مشاكل شائعة

| المشكلة | الحل |
|---------|------|
| صفحة بيضاء | افتح Console (F12) وشوف الأخطاء |
| 404 على `/minister/` | تأكد أن مجلد `minister/` مع `index.html` موجود |
| تسجيل الدخول لا يعمل | تحقق من إعدادات Supabase Auth (Site URL + Redirect URLs) |
| Magic link لا يصل | تحقق من إعدادات SMTP في Supabase أو مجلد Spam |
| `.htaccess` لا يعمل | تأكد أن mod_rewrite مفعل في Hostinger (عادةً مفعل تلقائياً) |

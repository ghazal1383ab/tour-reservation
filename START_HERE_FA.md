# راه‌اندازی سریع پروژه یکپارچه

این نسخه شامل فرانت‌اند React و بک‌اند FastAPI متصل به PostgreSQL است.

## قبل از اجرا

1. از دیتابیس فعلی خود Backup بگیر.
2. در pgAdmin دیتابیس `tour-reservation` را انتخاب کن.
3. فایل `database/01_english_site_migration.sql` را اجرا کن.
4. چون تاریخ تورهای فایل SQL ارسالی قدیمی است، اگر اطلاعات نمونه هستند، فایل `database/03_optional_demo_future_departures.sql` را هم بعد از بررسی تاریخ‌ها اجرا کن.

فایل `02_optional_demo_name_transliteration.sql` فقط برای نام‌های نمونه است و برای اطلاعات واقعی مشتری‌ها نباید اجرا شود.

## اجرای بک‌اند

در ترمینال وارد پوشه `backend` شو:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

فایل `.env` را باز کن و اطلاعات اتصال PostgreSQL و یک JWT secret قوی را وارد کن. برای ساخت JWT secret:

```powershell
py -c "import secrets; print(secrets.token_urlsafe(48))"
```

سپس:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

مستندات API: `http://127.0.0.1:8000/docs`

## اجرای فرانت‌اند

در یک ترمینال جدا وارد پوشه `frontend` شو:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

محتوای `.env` فرانت‌اند:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## حساب آزمایشی

- Email: `demo@travello.com`
- Password: `TravelDemo2027!`

این حساب فقط برای تست است؛ بعد از ورود رمز آن را تغییر بده.

کاربران قدیمی دیتابیس که هنوز رمز ندارند، از صفحه Register با همان ایمیل و شماره پاسپورتی که در دیتابیس ذخیره شده ثبت‌نام را تکمیل می‌کنند و رمز اختصاصی خودشان را انتخاب می‌کنند.

## نکته مهم برای سایت آنلاین

آدرس سایت آنلاین در فایل‌های ارسالی وجود نداشت. برای تنظیم دقیق CORS و آدرس API در نسخه آنلاین، آدرس سایت را هم بفرست. همچنین باید بک‌اند FastAPI روی یک سرویس قابل دسترس با HTTPS اجرا شود؛ هاست استاتیک فرانت‌اند به‌تنهایی نمی‌تواند FastAPI را اجرا کند.

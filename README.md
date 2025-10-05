# 🚗 Car Assistant App (React Native + Laravel API)

هذا المشروع عبارة عن تطبيق **مساعد سيارات** مبني باستخدام **React Native** مع واجهة خلفية (Backend) تعتمد على **Laravel API**.  
يوفر التطبيق نظام تسجيل دخول وتسجيل مستخدمين، تخزين آمن للتوكن، وإدارة كاملة لبيانات وصيانة السيارات مع خاصية التشخيص الذكي للمشاكل باستخدام **Gemini AI**.

---

## ✨ المزايا الأساسية

- 🔑 **المصادقة (Authentication)**

  - تسجيل مستخدم جديد (Register).
  - تسجيل الدخول (Login).
  - تسجيل الخروج (Logout).
  - جلب بيانات المستخدم الحالي (Current User).
  - تخزين التوكن محليًا في **AsyncStorage**.

- 🚙 **إدارة السيارة**

  - حفظ وتحديث بيانات السيارة (Car Info).
  - عرض بيانات السيارة الحالية.

- 🛠 **تشخيص مشاكل السيارة**

  - إدخال وصف المشكلة.
  - رفع صور (اختياري).
  - الحصول على تحليل واقتراحات حلول عبر **Gemini AI**.

- 📊 **لوحة التحكم (Dashboard)**

  - عرض بيانات عامة عن حالة السيارة والتحليلات السابقة.

- 📜 **سجل التحليلات**

  - عرض قائمة التحليلات السابقة مع تفاصيلها.
  - حذف تحليل محدد.

- 🛒 **إدارة المنتجات** (مثال إضافي)
  - عرض قائمة المنتجات.
  - إنشاء، تعديل، حذف المنتجات.

---

## 🏗 البنية المعمارية

- **Frontend (React Native)**

  - إدارة الحالة عبر `useState` + `AsyncStorage`.
  - `apiService.js` للتعامل مع جميع طلبات API.
  - التوكن يتم حفظه في AsyncStorage وإضافته تلقائيًا في الهيدر `Authorization`.

- **Backend (Laravel API)**
  - Laravel Sanctum لتوليد وإدارة التوكن.
  - قاعدة بيانات تحتوي جدول `personal_access_tokens` لتخزين الجلسات.
  - Endpoints للمصادقة، إدارة السيارة، التحليلات، والمنتجات.

---

## ⚙️ الإعداد والتشغيل

### المتطلبات

- Node.js + Expo (لتشغيل React Native).
- PHP 8+ + Composer (لتشغيل Laravel).
- MySQL أو SQLite كقاعدة بيانات.

### الخطوات

#### 1. إعداد Laravel API

```bash
git clone <laravel-repo>
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#0D0E15] px-6 text-center text-white">
        <span className="mb-3 rounded-full border border-[#242842] bg-[#141624] px-3 py-1 text-xs text-[#A78BFA]">
          404 • North Code
        </span>
        <h1 className="text-3xl font-bold">الصفحة غير موجودة</h1>
        <p className="mt-2 max-w-md text-sm text-[#9CA3AF]">
          الرابط الذي تبحث عنه غير متاح حالياً. يمكنك العودة إلى الصفحة الرئيسية.
        </p>
        <Link
          href="/ar"
          className="mt-6 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
        >
          العودة للرئيسية
        </Link>
      </body>
    </html>
  );
}

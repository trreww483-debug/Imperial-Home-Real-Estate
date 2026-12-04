import Link from "next/link";
import { BookOpen, ArrowLeft } from "lucide-react";

export default function BlogNotFound() {
  return (
    <main className="min-h-[70vh] bg-neutral-50 flex items-center justify-center px-4 py-20">
      <div className="bg-white rounded-3xl border border-neutral-200 p-10 max-w-md w-full text-center shadow-sm">
        <div className="h-14 w-14 rounded-2xl bg-accent-50 text-accent-600 flex items-center justify-center mx-auto mb-5">
          <BookOpen className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-black text-primary-950 mb-2">
          Article Not Found
        </h1>
        <p className="text-sm text-primary-600 leading-relaxed mb-6">
          This blog post may have been moved, renamed, or saved as a draft.
        </p>
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-900 hover:bg-accent-600 text-white text-xs font-bold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse All Blogs
        </Link>
      </div>
    </main>
  );
}

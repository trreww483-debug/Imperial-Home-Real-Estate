import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  MessageCircle,
  BookOpen,
  Tag,
} from "lucide-react";
import { getPublishedBlogBySlug, getRelatedBlogs } from "@/app/actions/blogs";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);
  if (!blog) return { title: "Article Not Found" };

  return {
    title: `${blog.title} | Blog`,
    description: blog.excerpt,
    alternates: {
      canonical: `${siteConfig.url}/blogs/${blog.slug}`,
    },
    openGraph: {
      title: blog.title,
      description: blog.excerpt,
      url: `${siteConfig.url}/blogs/${blog.slug}`,
      type: "article",
      publishedTime: new Date(blog.publishedAt).toISOString(),
    },
    twitter: {
      card: "summary",
      title: blog.title,
      description: blog.excerpt,
    },
  };
}

/** Render plain text, headings (#/##/###), bullet lists (-/*), and numbered lists (1.) cleanly. */
function renderArticleContent(content: string) {
  const blocks = content.split(/\n{2,}/);

  return blocks.map((rawBlock, idx) => {
    const block = rawBlock.trim();
    if (!block) return null;

    if (block.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="text-lg sm:text-xl font-bold text-primary-950 mt-8 mb-3 tracking-tight flex items-center gap-2"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent-500 shrink-0" />
          <span>{block.slice(4).trim()}</span>
        </h3>
      );
    }

    if (block.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="text-xl sm:text-2xl font-extrabold text-primary-950 mt-10 mb-4 pb-2 border-b border-neutral-100 tracking-tight"
        >
          {block.slice(3).trim()}
        </h2>
      );
    }

    if (block.startsWith("# ")) {
      return (
        <h2
          key={idx}
          className="text-2xl sm:text-3xl font-black text-primary-950 mt-10 mb-4 tracking-tight"
        >
          {block.slice(2).trim()}
        </h2>
      );
    }

    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const isBulletList =
      lines.length > 0 && lines.every((l) => l.startsWith("- ") || l.startsWith("* "));

    if (isBulletList) {
      return (
        <ul
          key={idx}
          className="space-y-3 my-6 bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5"
        >
          {lines.map((line, liIdx) => (
            <li
              key={liIdx}
              className="flex items-start gap-2.5 text-sm sm:text-base text-primary-800 leading-relaxed"
            >
              <CheckCircle2 className="h-4 w-4 text-accent-500 shrink-0 mt-1" />
              <span>{line.slice(2).trim()}</span>
            </li>
          ))}
        </ul>
      );
    }

    const isNumberedList =
      lines.length > 0 && lines.every((l) => /^\d+\.\s+/.test(l));

    if (isNumberedList) {
      return (
        <ol key={idx} className="space-y-3 my-6">
          {lines.map((line, liIdx) => (
            <li
              key={liIdx}
              className="flex items-start gap-3 text-sm sm:text-base text-primary-800 leading-relaxed"
            >
              <span className="h-6 w-6 rounded-full bg-accent-50 text-accent-700 border border-accent-200 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                {liIdx + 1}
              </span>
              <span>{line.replace(/^\d+\.\s+/, "").trim()}</span>
            </li>
          ))}
        </ol>
      );
    }

    return (
      <p
        key={idx}
        className="text-base sm:text-[17px] text-primary-700 leading-[1.8] whitespace-pre-line mb-5"
      >
        {block}
      </p>
    );
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const relatedBlogs = await getRelatedBlogs(blog.id, 3);
  const authorDisplay = blog.authorName || blog.author?.name || "Imperial Home Team";
  const formattedDate = new Date(blog.publishedAt).toLocaleDateString("en-PK", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.excerpt,
    datePublished: new Date(blog.publishedAt).toISOString(),
    dateModified: new Date(blog.updatedAt).toISOString(),
    author: {
      "@type": "Person",
      name: authorDisplay,
    },
    publisher: {
      "@type": "Organization",
      name: "Imperial Home Real Estate",
      url: siteConfig.url,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.url}/blogs/${blog.slug}`,
    },
  };

  return (
    <main className="min-h-screen bg-neutral-50 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />

      {/* Editorial Typographic Hero (No Images) */}
      <section className="bg-primary-950 text-white pt-12 pb-20 sm:pt-16 sm:pb-28 border-b border-primary-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[300px] bg-accent-500/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-primary-300 mb-7">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/blogs" className="hover:text-white transition-colors">
              Blogs
            </Link>
            <span>/</span>
            <Link
              href={`/blogs?category=${encodeURIComponent(blog.category)}`}
              className="text-accent-300 hover:text-accent-200 transition-colors"
            >
              {blog.category}
            </Link>
          </div>

          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-500/20 border border-accent-400/30 text-accent-300 text-xs font-bold uppercase tracking-wider">
                <Tag className="h-3 w-3" />
                {blog.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-300">
                <Clock className="h-3.5 w-3.5 text-accent-400" />
                {blog.readTime} min read
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-300">
                <Calendar className="h-3.5 w-3.5 text-accent-400" />
                {formattedDate}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] mb-5">
              {blog.title}
            </h1>

            <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary-100">
              <User className="h-4 w-4 text-accent-400" />
              <span>Written by {authorDisplay}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Editorial Content & Sidebar (No Images) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Article Body Card */}
          <article className="lg:col-span-8 bg-white rounded-3xl border border-neutral-200 shadow-xl shadow-primary-950/5 p-6 sm:p-10 lg:p-12">
            {/* Lead Summary Callout */}
            <div className="border-l-4 border-accent-500 bg-accent-50/40 rounded-r-2xl px-5 py-4 mb-8">
              <p className="text-xs font-extrabold uppercase tracking-wider text-accent-700 mb-1">
                Article Overview
              </p>
              <p className="text-base sm:text-lg text-primary-900 font-medium leading-relaxed">
                {blog.excerpt}
              </p>
            </div>

            {/* Formatted Article Prose */}
            <div className="max-w-none">{renderArticleContent(blog.content)}</div>

            {/* Bottom Navigation & CTA */}
            <div className="mt-12 pt-8 border-t border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Link
                href="/blogs"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary-700 hover:text-accent-600 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to All Articles
              </Link>

              <Link
                href="/properties"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-900 hover:bg-accent-600 text-white text-xs font-bold transition-colors shadow-xs"
              >
                Explore Islamabad Properties
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>

          {/* Right: Sticky Editorial Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {/* Article Snapshot Card */}
            <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-xs space-y-4">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-primary-950 pb-3 border-b border-neutral-100">
                Article Details
              </h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-neutral-500 font-medium">Category</span>
                  <span className="font-bold text-accent-700">{blog.category}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-neutral-500 font-medium">Author</span>
                  <span className="font-bold text-primary-900">{authorDisplay}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-neutral-500 font-medium">Published</span>
                  <span className="font-bold text-primary-900">{formattedDate}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-neutral-500 font-medium">Reading Time</span>
                  <span className="font-bold text-primary-900">{blog.readTime} min read</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-neutral-500 font-medium">Office</span>
                  <span className="font-bold text-primary-900 inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-accent-500" />
                    F-10 Markaz, Islamabad
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Consultancy Card */}
            <div className="bg-primary-950 text-white rounded-3xl p-6 shadow-lg border border-primary-900 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-accent-500/20 border border-accent-400/30 flex items-center justify-center text-accent-400">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">
                  Need Property Advice?
                </h3>
                <p className="text-xs text-primary-200 leading-relaxed mt-1.5">
                  Speak with Imperial Home Real Estate for sell, rent, and purchase across all CDA sectors in Islamabad.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold transition-colors"
                >
                  Schedule Consultation
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href="https://wa.me/923332834151?text=Hi%20Imperial%20Home%20Real%20Estate,%20I%20read%20your%20blog%20and%20would%20like%20to%20consult%20with%20you."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                  WhatsApp: 0333 2834151
                </a>
              </div>
            </div>

            {/* Related Recent Blogs (No Images) */}
            {relatedBlogs.length > 0 && (
              <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-xs space-y-4">
                <h2 className="text-xs font-extrabold uppercase tracking-widest text-primary-950 pb-3 border-b border-neutral-100 flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-accent-500" />
                  More Articles
                </h2>
                <div className="space-y-4 divide-y divide-neutral-100">
                  {relatedBlogs.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/blogs/${rel.slug}`}
                      className="block pt-3 first:pt-0 group"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-accent-600">
                        {rel.category}
                      </span>
                      <h3 className="text-sm font-bold text-primary-950 group-hover:text-accent-600 transition-colors leading-snug mt-0.5 line-clamp-2">
                        {rel.title}
                      </h3>
                      <p className="text-[11px] text-neutral-400 mt-1">
                        {rel.readTime} min read •{" "}
                        {new Date(rel.publishedAt).toLocaleDateString("en-PK", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}

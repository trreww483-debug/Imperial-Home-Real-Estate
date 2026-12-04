import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, User, ArrowRight, Building2 } from "lucide-react";
import { getPublishedBlogBySlug } from "@/app/actions/blogs";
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

/** Render plain text / lightweight markdown headings and bullet lists cleanly without external dependencies. */
function renderArticleContent(content: string) {
  const blocks = content.split(/\n{2,}/);

  return blocks.map((rawBlock, idx) => {
    const block = rawBlock.trim();
    if (!block) return null;

    if (block.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="text-xl font-bold text-primary-950 mt-8 mb-3 tracking-tight"
        >
          {block.slice(4).trim()}
        </h3>
      );
    }

    if (block.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="text-2xl font-extrabold text-primary-950 mt-10 mb-4 tracking-tight"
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
        <ul key={idx} className="space-y-2.5 my-5 pl-5 list-disc marker:text-accent-500">
          {lines.map((line, liIdx) => (
            <li
              key={liIdx}
              className="text-base sm:text-lg text-primary-700 leading-relaxed pl-1"
            >
              {line.slice(2).trim()}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p
        key={idx}
        className="text-base sm:text-lg text-primary-700 leading-relaxed whitespace-pre-line mb-5"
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

  const authorDisplay = blog.authorName || blog.author?.name || "Imperial Home Team";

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

      {/* Clean Typographic Article Header (No Images) */}
      <section className="bg-primary-950 text-white py-16 sm:py-24 border-b border-primary-900">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary-300 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Blogs
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent-500/20 border border-accent-400/30 text-accent-300 text-xs font-bold uppercase tracking-wider">
              {blog.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-300">
              <Clock className="h-3.5 w-3.5" />
              {blog.readTime} min read
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-300">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(blog.publishedAt).toLocaleDateString("en-PK", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-5">
            {blog.title}
          </h1>

          <p className="text-base sm:text-xl text-primary-200 leading-relaxed font-normal mb-6">
            {blog.excerpt}
          </p>

          <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary-100">
            <User className="h-4 w-4 text-accent-400" />
            <span>By {authorDisplay}</span>
          </div>
        </div>
      </section>

      {/* Article Body */}
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-3xl border border-neutral-200 shadow-xl shadow-primary-950/5 p-7 sm:p-12 lg:p-14">
          <div className="max-w-none">{renderArticleContent(blog.content)}</div>

          {/* CTA Strip */}
          <div className="mt-12 pt-8 border-t border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div>
              <h3 className="text-lg font-extrabold text-primary-950 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-accent-500" />
                Looking for Property in Islamabad?
              </h3>
              <p className="text-sm text-primary-600 mt-1">
                Explore verified listings or consult our specialists at F-10 Markaz.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/properties"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-900 hover:bg-primary-800 text-white text-xs font-bold transition-colors"
              >
                Browse Properties
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}

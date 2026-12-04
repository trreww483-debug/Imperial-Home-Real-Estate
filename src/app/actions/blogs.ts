"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function buildExcerpt(excerpt: string | undefined, content: string): string {
  const clean = (excerpt || "").trim();
  if (clean.length > 0) return clean;
  const plain = content
    .replace(/^#+\s+/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 180 ? `${plain.slice(0, 177).trim()}...` : plain;
}

const blogSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  excerpt: z.string().trim().max(500).optional(),
  content: z.string().trim().min(20, "Blog content must be at least 20 characters"),
  category: z.string().trim().min(1).default("Market Insights"),
  authorName: z.string().trim().max(100).optional(),
  isPublished: z.boolean().default(true),
});

async function ensureUniqueSlug(baseTitle: string, excludeId?: string): Promise<string> {
  const base = generateSlug(baseTitle) || "blog-post";
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = await prisma.blog.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter++;
  }
}

export async function getPublishedBlogs(options?: {
  category?: string;
  query?: string;
  sort?: string;
}) {
  try {
    const where: any = { isPublished: true };
    if (options?.category && options.category !== "All") {
      where.category = options.category;
    }
    if (options?.query?.trim()) {
      const q = options.query.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { excerpt: { contains: q, mode: "insensitive" } },
        { content: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
      ];
    }

    const orderBy: any =
      options?.sort === "oldest"
        ? [{ publishedAt: "asc" }, { createdAt: "asc" }]
        : options?.sort === "shortest"
        ? [{ readTime: "asc" }, { publishedAt: "desc" }]
        : [{ publishedAt: "desc" }, { createdAt: "desc" }];

    return await prisma.blog.findMany({
      where,
      orderBy,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        category: true,
        authorName: true,
        readTime: true,
        publishedAt: true,
        createdAt: true,
        author: {
          select: { name: true },
        },
      },
    });
  } catch (error) {
    console.error("Failed to fetch published blogs:", error);
    return [];
  }
}

export async function getPublishedBlogBySlug(slug: string) {
  try {
    const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();
    return await prisma.blog.findFirst({
      where: {
        slug: { equals: normalizedSlug, mode: "insensitive" },
        isPublished: true,
      },
      include: {
        author: {
          select: { name: true, designation: true },
        },
      },
    });
  } catch (error) {
    console.error("Failed to fetch blog by slug:", error);
    return null;
  }
}

export async function getRelatedBlogs(excludeId: string, limit = 3) {
  try {
    return await prisma.blog.findMany({
      where: {
        isPublished: true,
        id: { not: excludeId },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        readTime: true,
        publishedAt: true,
      },
    });
  } catch (error) {
    console.error("Failed to fetch related blogs:", error);
    return [];
  }
}

export async function getAdminBlogs() {
  await requireAdmin();
  return prisma.blog.findMany({
    orderBy: [{ createdAt: "desc" }],
    include: {
      author: {
        select: { name: true, email: true },
      },
    },
  });
}

export async function createBlog(input: z.input<typeof blogSchema>) {
  try {
    const session = await requireAdmin();
    const parsed = blogSchema.parse(input);
    const slug = await ensureUniqueSlug(parsed.title);

    const blog = await prisma.blog.create({
      data: {
        title: parsed.title,
        slug,
        excerpt: buildExcerpt(parsed.excerpt, parsed.content),
        content: parsed.content,
        category: parsed.category,
        authorName: parsed.authorName?.trim() || session.user.name || "Imperial Home Team",
        readTime: estimateReadTime(parsed.content),
        isPublished: parsed.isPublished,
        publishedAt: new Date(),
        authorId: session.user.id,
      },
      include: {
        author: {
          select: { name: true, email: true },
        },
      },
    });

    revalidatePath("/blogs");
    revalidatePath(`/blogs/${blog.slug}`);
    revalidatePath("/admin/blogs");
    revalidatePath("/sitemap.xml");

    return { success: true, blog };
  } catch (error: any) {
    return {
      success: false,
      error: error?.issues?.[0]?.message || error?.message || "Failed to publish blog post.",
    };
  }
}

export async function updateBlog(
  id: string,
  input: z.input<typeof blogSchema>
) {
  try {
    await requireAdmin();
    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) {
      return { success: false, error: "Blog post not found." };
    }

    const parsed = blogSchema.parse(input);
    const slug =
      parsed.title !== existing.title
        ? await ensureUniqueSlug(parsed.title, id)
        : existing.slug;

    const blog = await prisma.blog.update({
      where: { id },
      data: {
        title: parsed.title,
        slug,
        excerpt: buildExcerpt(parsed.excerpt, parsed.content),
        content: parsed.content,
        category: parsed.category,
        authorName: parsed.authorName?.trim() || existing.authorName,
        readTime: estimateReadTime(parsed.content),
        isPublished: parsed.isPublished,
        publishedAt:
          !existing.isPublished && parsed.isPublished
            ? new Date()
            : existing.publishedAt,
      },
      include: {
        author: {
          select: { name: true, email: true },
        },
      },
    });

    revalidatePath("/blogs");
    revalidatePath(`/blogs/${existing.slug}`);
    revalidatePath(`/blogs/${blog.slug}`);
    revalidatePath("/admin/blogs");
    revalidatePath("/sitemap.xml");

    return { success: true, blog };
  } catch (error: any) {
    return {
      success: false,
      error: error?.issues?.[0]?.message || error?.message || "Failed to update blog post.",
    };
  }
}

export async function toggleBlogPublished(id: string) {
  try {
    await requireAdmin();
    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) {
      return { success: false, error: "Blog post not found." };
    }

    const nextState = !existing.isPublished;
    const blog = await prisma.blog.update({
      where: { id },
      data: {
        isPublished: nextState,
        publishedAt: nextState ? new Date() : existing.publishedAt,
      },
      include: {
        author: {
          select: { name: true, email: true },
        },
      },
    });

    revalidatePath("/blogs");
    revalidatePath(`/blogs/${blog.slug}`);
    revalidatePath("/admin/blogs");
    revalidatePath("/sitemap.xml");

    return { success: true, blog };
  } catch (error: any) {
    return {
      success: false,
      error: error?.message || "Failed to update publish status.",
    };
  }
}

export async function deleteBlog(id: string) {
  try {
    await requireAdmin();
    const existing = await prisma.blog.findUnique({
      where: { id },
      select: { slug: true },
    });
    if (!existing) {
      return { success: false, error: "Blog post not found." };
    }

    await prisma.blog.delete({ where: { id } });

    revalidatePath("/blogs");
    revalidatePath(`/blogs/${existing.slug}`);
    revalidatePath("/admin/blogs");
    revalidatePath("/sitemap.xml");

    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error?.message || "Failed to delete blog post.",
    };
  }
}

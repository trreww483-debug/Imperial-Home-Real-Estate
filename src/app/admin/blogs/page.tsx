import { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminBlogs } from "@/app/actions/blogs";
import { BlogsManager } from "@/components/admin/blogs-manager";

export const metadata: Metadata = {
  title: "Blog Management | Admin Dashboard",
  description: "Write, publish, and manage real estate blog posts.",
};

export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  const session = await requireAdmin();
  const blogs = await getAdminBlogs();

  return (
    <div className="w-full">
      <BlogsManager
        initialBlogs={blogs as any}
        defaultAuthorName={session.user.name || "Imperial Home Team"}
      />
    </div>
  );
}

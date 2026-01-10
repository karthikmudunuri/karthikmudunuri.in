import type { Post } from "@/types/post";
import type { Work } from "@/types/work";

import { HoverFadeContainer, HoverFadeItem } from "@/components/motion/staggers/hover-fade";
import { formatter } from "@/lib/formatter";
import { getPosts } from "@/lib/mdx";
import { getWorks } from "@/lib/works";

import { ArrowUpRight } from "lucide-react";
import { Link as NextViewTransition } from "next-view-transitions";
import Image from "next/image";
import React from "react";

interface PostsProps {
  category: "writings" | "craft" | "works";
}

export function Posts({ category }: PostsProps) {
  if (category === "works") {
    const works = React.useMemo(() => getWorks(), []);

    if (!works.length) return null;

    return (
      <section className="mt-6 flex flex-col">
        {/* Header */}
        <div className="flex justify-between">
          <h2 className="py-2 text-muted capitalize">
            {category} <span className="text-muted">({works.length})</span>
          </h2>
        </div>
        <div className="border-border border-t" />

        <HoverFadeContainer className="mt-4">
          <WorksLayout works={works} />
        </HoverFadeContainer>
      </section>
    );
  }

  const posts = React.useMemo(() => getPosts(category).sort((a, b) => new Date(b.time.created).getTime() - new Date(a.time.created).getTime()), [category]);

  if (!posts.length) return null;

  return (
    <section className="mt-6 flex flex-col">
      {/* Header */}
      <NextViewTransition href={`/${category}`} className="flex justify-between">
        <h2 className="py-2 text-muted capitalize">
          {category} <span className="text-muted">({posts.length})</span>
        </h2>
      </NextViewTransition>
      <div className="border-border border-t" />

      <HoverFadeContainer className="mt-4">
        {category === "craft" ? <CraftLayout posts={posts} category={category} /> : <WritingsLayout posts={posts} category={category} />}
      </HoverFadeContainer>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Layouts                                  */
/* -------------------------------------------------------------------------- */

function WritingsLayout({
  posts,
  category,
}: {
  posts: Post[];
  category: string;
}) {
  return (
    <div className="flex flex-col">
      {posts.map((post, index) => (
        <HoverFadeItem key={post.slug} index={index}>
          <NextViewTransition href={`/${category}/${post.slug}`} className="group relative block py-4 pr-8 transition-opacity hover:opacity-80">
            {/* Content */}
            <p className="line-clamp-1">{post.title}</p>

            <time className="text-muted text-sm">{formatter.date(new Date(post.time.created))}</time>

            {/* Hover Arrow */}
            <ArrowUpRight className="-translate-y-1/2 pointer-events-none absolute top-1/2 right-0 mr-2 h-5 w-5 translate-x-[-4px] text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 " />
          </NextViewTransition>
        </HoverFadeItem>
      ))}
    </div>
  );
}

function CraftLayout({ posts, category }: { posts: Post[]; category: string }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {posts.map((post, index) => (
        <HoverFadeItem key={post.slug} index={index}>
          <div className="flex flex-col gap-3">
            {/* Media (Image or Video) */}
            <NextViewTransition href={`/${category}/${post.slug}`}>
              <div className="relative aspect-video w-full overflow-hidden border border-border bg-muted">
                {post.media?.video ? (
                  <video
                    src={post.media.video}
                    poster={post.media?.image}
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                    autoPlay
                    loop
                  />
                ) : post.media?.image ? (
                  <Image src={post.media.image} alt={post.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 33vw" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">No media</div>
                )}
              </div>
            </NextViewTransition>
          </div>
        </HoverFadeItem>
      ))}
    </div>
  );
}

function WorksLayout({ works }: { works: Work[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {works.map((work, index) => (
        <HoverFadeItem key={work.url} index={index}>
          <div className="flex flex-col gap-3">
            {/* Media (Image or Video) */}
            <a href={work.url} target="_blank" rel="noopener noreferrer" className="group relative block">
              <div className="relative aspect-video w-full overflow-hidden border border-border bg-muted">
                {work.video ? (
                  <video
                    src={work.video}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    muted
                    playsInline
                    autoPlay
                    loop
                  />
                ) : work.image ? (
                  <Image
                    src={work.image}
                    alt={work.title}
                    fill
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">Cooking...</div>
                )}
              </div>
            </a>
          </div>
        </HoverFadeItem>
      ))}
    </div>
  );
}

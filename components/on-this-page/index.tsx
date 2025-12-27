"use client";

import type React from "react";

import { cn } from "@/lib/cn";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

export const MiniTOC: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  /** Collect headings */
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll("h1, h2, h3")) as HTMLElement[];

    const items = nodes
      .filter((h) => h.id)
      .map((h) => ({
        id: h.id,
        text: h.innerText,
        level: Number(h.tagName.replace("H", "")),
      }));

    setHeadings(items);
  }, []);

  /** Track active heading */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // biome-ignore lint/complexity/noForEach: <explanation>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
      },
    );

    // biome-ignore lint/complexity/noForEach: <explanation>
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    setOpen(false);
    window.scrollTo({
      top: el.offsetTop - 100,
      behavior: "smooth",
    });
  }, []);

  return (
    <>
      {/* Trigger */}
      {/* biome-ignore lint/a11y/useButtonType: <explanation> */}
      <button
        onClick={() => setOpen(true)}
        className="-translate-x-1/2 fixed bottom-6 left-1/2 rounded-full border border-white/10 bg-black/70 px-4 py-2 text-sm text-white backdrop-blur-md"
      >
        Table of contents
      </button>

      {/* Overlay */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />

            {/* TOC Panel */}
            <motion.div
              className="-translate-x-1/2 fixed bottom-24 left-1/2 z-50 max-h-[60vh] w-[320px] overflow-auto rounded-2xl border border-white/10 bg-neutral-900 p-4 text-white"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <ul className="space-y-2">
                {headings.map((h) => {
                  const isActive = h.id === activeId;

                  return (
                    <li key={h.id}>
                      {/* biome-ignore lint/a11y/useButtonType: <explanation> */}
                      <button
                        onClick={() => scrollTo(h.id)}
                        className={cn("w-full text-left text-sm transition-opacity", "hover:opacity-100", isActive ? "opacity-100" : "opacity-60")}
                        style={{
                          paddingLeft: (h.level - 1) * 12,
                          fontWeight: 400,
                        }}
                      >
                        {h.text}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

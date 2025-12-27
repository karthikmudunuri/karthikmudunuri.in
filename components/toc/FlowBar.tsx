"use client";

import { cn } from "@/lib/cn";

import { SimplexNoise } from "@paper-design/shaders-react";
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { useTheme } from "next-themes";
import React, { useCallback, useEffect, useRef, useState } from "react";

const PEEK_VIEW_HEIGHT = 50;
const FULL_BAR_HEIGHT = 260;

const SPRING_CONFIG = {
  type: "spring" as const,
  damping: 18,
  mass: 0.5,
  stiffness: 180,
};

const TIMING_CONFIG = {
  type: "tween" as const,
  duration: 0.25,
  ease: "easeOut" as const,
};

interface Heading {
  id: string;
  text: string;
  level: string;
  top?: number;
}

interface FlowBarProps {
  title?: string;
}

interface RadialProgressProps {
  progress: number;
}

const RadialProgress: React.FC<RadialProgressProps> = ({ progress }) => {
  const radius = PEEK_VIEW_HEIGHT - 12;
  const strokeWidth = 9;
  const circumference = 2 * Math.PI * radius;
  const size = 32;

  const dashOffset = useMotionValue((1 - progress) * circumference);

  React.useEffect(() => {
    animate(dashOffset, (1 - progress) * circumference, SPRING_CONFIG);
  }, [progress, dashOffset, circumference]);

  const [currentDashOffset, setCurrentDashOffset] = React.useState((1 - progress) * circumference);

  React.useEffect(() => {
    const unsubscribe = dashOffset.on("change", (latest) => {
      setCurrentDashOffset(latest);
    });
    return unsubscribe;
  }, [dashOffset]);

  const strokeColor = "#ffffff";
  const bgStrokeColor = "rgba(255, 255, 255, 0.2)";

  return (
    <motion.div className="flex h-full items-center justify-center px-2">
      <svg width={size} height={size} viewBox="-50 -50 100 100">
        {/* Background Circle */}
        <circle cx="0" cy="0" r={radius} stroke={bgStrokeColor} strokeWidth={strokeWidth} fill="none" />

        {/* Progress Circle */}
        <circle
          cx="0"
          cy="0"
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={currentDashOffset}
          strokeLinecap="round"
          transform="rotate(-90)"
        />
      </svg>
    </motion.div>
  );
};

export const FlowBar: React.FC<FlowBarProps> = ({ title }) => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("down");
  const prevIndexRef = useRef(0);

  // Determine if we're in dark mode (TOC is always dark-themed)
  const isDark = mounted && (resolvedTheme === "dark" || (resolvedTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches));

  useEffect(() => {
    setMounted(true);
  }, []);

  const getHeadings = useCallback(() => {
    return Array.from(document.querySelectorAll("h1, h2, h3"))
      .filter((heading) => heading.id)
      .map((heading) => ({
        id: heading.id,
        text: heading.textContent || "",
        level: heading.tagName.toLowerCase(),
        top: (heading as HTMLElement).offsetTop,
      }));
  }, []);

  useEffect(() => {
    const collectedHeadings = getHeadings();
    setHeadings(collectedHeadings);
    prevIndexRef.current = 0;

    const observerOptions = {
      root: null,
      threshold: 0,
    };

    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      const visibleSet = new Set<string>();

      for (const entry of entries) {
        const headingId = entry.target.id;

        if (entry.isIntersecting) {
          visibleSet.add(headingId);
        }
      }

      // Determine current index based on visible headings
      if (visibleSet.size > 0) {
        const visibleIds = Array.from(visibleSet);
        const currentHeadingId = visibleIds[visibleIds.length - 1];
        const index = collectedHeadings.findIndex((h) => h.id === currentHeadingId);
        if (index !== -1 && index !== prevIndexRef.current) {
          // Update scroll direction based on index change
          if (index > prevIndexRef.current) {
            setScrollDirection("down");
          } else if (index < prevIndexRef.current) {
            setScrollDirection("up");
          }
          prevIndexRef.current = index;
          setCurrentIndex(index);
        }
      }
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);

    for (const heading of collectedHeadings) {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    }

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;
      setScrollProgress(Math.max(0, Math.min(1, progress)));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial calculation

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [getHeadings]);

  // Theme-aware background color - matching Victor's site colors (TOC is always dark)
  const backgroundColor = "rgb(18, 18, 18)";
  const borderColor = "rgba(255, 255, 255, 0.08)";

  // Click outside handler
  const tocRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isExpanded) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (tocRef.current && !tocRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };

    // Add event listener with a small delay to avoid immediate trigger
    const timeoutId = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isExpanded]);

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop blur overlay */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TIMING_CONFIG}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-md"
            onClick={() => setIsExpanded(false)}
          />
        )}
      </AnimatePresence>

      <motion.div
        ref={tocRef}
        className="-translate-x-1/2 fixed bottom-4 left-1/2 z-50 overflow-hidden"
        style={{
          backgroundColor,
          border: `1px solid ${borderColor}`,
          boxShadow: isDark ? "0 4px 12px rgba(0, 0, 0, 0.4), 0 2px 4px rgba(0, 0, 0, 0.3)" : "0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)",
          willChange: "width, height, border-radius",
        }}
        layout
        animate={{
          width: isExpanded ? "min(90vw, 600px)" : "50%",
          maxWidth: isExpanded ? "600px" : "250px",
          height: isExpanded ? FULL_BAR_HEIGHT : PEEK_VIEW_HEIGHT,
          borderRadius: isExpanded ? 38 : 60,
          borderTopLeftRadius: isExpanded ? 30 : 60,
          borderTopRightRadius: isExpanded ? 30 : 60,
        }}
        transition={SPRING_CONFIG}
      >
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded((prev) => !prev);
          }}
          className="w-full cursor-pointer border-0 bg-transparent p-0"
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <motion.div
            className="flex flex-row items-center"
            layout
            animate={{
              height: isExpanded ? 100 : PEEK_VIEW_HEIGHT,
              padding: isExpanded ? 11 : 0,
              gap: isExpanded ? 3 : 0,
            }}
            transition={TIMING_CONFIG}
            style={{ willChange: "height, padding" }}
          >
            <div className="h-full p-[10px]">
              <motion.div
                className="relative flex aspect-square h-full items-center justify-center overflow-hidden rounded-full bg-white"
                animate={{
                  borderRadius: isExpanded ? 12 : PEEK_VIEW_HEIGHT,
                }}
                transition={TIMING_CONFIG}
              >
                <SimplexNoise
                  width={100}
                  height={100}
                  colors={["#4449cf", "#ffd1e0", "#f94346", "#ffd36b", "#ffffff"]}
                  stepsPerColor={10}
                  softness={1}
                  speed={1.2}
                  scale={0.6}
                  fit="cover"
                />
              </motion.div>
            </div>
            <div className="flex max-h-full flex-1 flex-col justify-center overflow-hidden">
              {!isExpanded ? (
                <div className="relative flex h-[18px] items-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentIndex}
                      initial={{
                        opacity: 0,
                        y: scrollDirection === "down" ? 10 : -10,
                      }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        y: scrollDirection === "down" ? -10 : 10,
                      }}
                      transition={{
                        duration: 0.2,
                        ease: "easeOut",
                      }}
                      className={cn("absolute inset-0 flex items-center truncate pr-2 font-semibold text-white")}
                      style={{ fontSize: 12, color: "#ffffff" }}
                    >
                      {headings[currentIndex]?.text || ""}
                    </motion.span>
                  </AnimatePresence>
                </div>
              ) : (
                <div className="relative flex h-[18px] items-center">
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={TIMING_CONFIG}>
                    <span
                      className={cn("absolute inset-0 flex items-center truncate pr-2 font-semibold text-white")}
                      style={{ fontSize: 12, color: "#ffffff" }}
                    >
                      {title}
                    </span>
                  </motion.div>
                </div>
              )}
            </div>
            <RadialProgress progress={scrollProgress} />
          </motion.div>
        </motion.button>
      </motion.div>
    </>
  );
};

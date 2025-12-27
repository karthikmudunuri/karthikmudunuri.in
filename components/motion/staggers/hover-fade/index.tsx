"use client";

import { motion } from "framer-motion";
import React from "react";

/* ---------------- Variants ---------------- */

const itemVariants = {
  hidden: {
    opacity: 0.6,
    filter: "blur(2px)",
    transition: { duration: 0.2 },
  },
  show: {
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      type: "spring",
      stiffness: 150,
      damping: 19,
      mass: 1.2,
    },
  },
};

/* ---------------- Context ---------------- */

interface HoverContextValue {
  activeIndex: number | null;
  setActiveIndex: (index: number | null) => void;
}

const HoverContext = React.createContext<HoverContextValue | null>(null);

/* ---------------- Container ---------------- */

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function HoverFadeContainer({ children, className }: ContainerProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  return (
    <HoverContext.Provider value={{ activeIndex, setActiveIndex }}>
      <motion.div className={className}>{children}</motion.div>
    </HoverContext.Provider>
  );
}

/* ---------------- Item ---------------- */

interface ItemProps {
  children: React.ReactNode;
  index: number;
}

export function HoverFadeItem({ children, index }: ItemProps) {
  const ctx = React.useContext(HoverContext);
  if (!ctx) return null;

  const { activeIndex, setActiveIndex } = ctx;

  return (
    <motion.div
      variants={itemVariants}
      animate={activeIndex === null || activeIndex === index ? "show" : "hidden"}
      onMouseEnter={() => setActiveIndex(index)}
      onMouseLeave={() => setActiveIndex(null)}
    >
      {children}
    </motion.div>
  );
}

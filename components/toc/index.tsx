"use client";

import { useState, useEffect, useCallback } from "react"
import { InteractionContainer } from "./interactive-container"
import { AnimatePresence, motion, MotionConfig, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { cn } from "@/lib/cn";
import FocusLock from 'react-focus-lock';

interface HeadingItem {
    id: string;
    text: string;
    level: number;
}

type ItemId = string;


export const ChronicleChaptersNavMenu = () => {
    const [headings, setHeadings] = useState<HeadingItem[]>([]);
    const [selected, setSelected] = useState<ItemId | null>(null);
    const [showExpandedMenu, setShowExpandedMenu] = useState(false);
    const { scrollYProgress } = useScroll();
    const currentItemValue = useTransform(scrollYProgress, [0, 1], [0, Math.max(headings.length, 1)]);
    const navTranslationY = useTransform(scrollYProgress, [0, 1], [25, -25]);

    const getHeadings = useCallback(() => {
        const nodes = Array.from(document.querySelectorAll("h1, h2, h3")) as HTMLElement[];
        
        const items = nodes
            .filter((h) => h.id)
            .map((h) => ({
                id: h.id,
                text: h.innerText,
                level: Number(h.tagName.replace("H", "")),
            }));
        
        return items;
    }, []);

    useEffect(() => {
        const collectedHeadings = getHeadings();
        setHeadings(collectedHeadings);
        if (collectedHeadings.length > 0) {
            setSelected(collectedHeadings[0].id);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setSelected(entry.target.id);
                    }
                }
            },
            {
                rootMargin: "-40% 0px -50% 0px",
            }
        );

        for (const h of collectedHeadings) {
            const el = document.getElementById(h.id);
            if (el) observer.observe(el);
        }

        return () => observer.disconnect();
    }, [getHeadings]);

    useMotionValueEvent(currentItemValue, "change", (itemValue) => {
        if (headings.length === 0) return;
        const itemIndex = Math.floor(itemValue);
        const item = headings[itemIndex];
        if (item) setSelected(item.id);
    })

    const handleSelection = (id: ItemId) => {
        setSelected(id);
        const element = document.getElementById(id);
        // rAF minimizes flicker of nav when selected
        requestAnimationFrame(() => {
            if (element) {
                window.scrollTo({
                    top: element.offsetTop - 100,
                    behavior: "smooth",
                });
            }
        })
    }

    if (headings.length === 0) {
        return null;
    }

    return (
        <MotionConfig transition={{ duration: showExpandedMenu ? 1 : 0.5, type: 'spring', bounce: showExpandedMenu ? 0.3 : 0.15 }}>
            <InteractionContainer className="font-mono h-auto">
                <motion.nav
                    initial={{
                        y: navTranslationY.get(),
                    }}
                    animate={{
                        y: !showExpandedMenu ? navTranslationY.get() : '0px'
                    }} className="fixed left-4 top-1/2 -translate-y-1/2" onMouseEnter={() => setShowExpandedMenu(true)} onMouseLeave={() => setShowExpandedMenu(false)}>

                    <AnimatePresence mode='popLayout'>
                        {!showExpandedMenu ?
                            <motion.ol
                                animate={{
                                    opacity: 1,
                                    filter: 'blur(0px)',
                                }}
                                exit={{
                                    opacity: 0,
                                    filter: 'blur(8px)',
                                }}
                                key='items-lines' layoutId='items-container' className={cn("flex flex-col gap-1.5 w-10 overflow-clip")}>
                                {headings.map((item) =>
                                    <motion.li
                                        key={item.id}
                                        layoutId={item.id}
                                        className={cn("h-0.5 bg-zinc-50/50 w-3", selected === item.id && "bg-zinc-50 w-6")}>
                                    </motion.li>
                                )}
                            </motion.ol> :
                            <FocusLock>
                                <motion.ol
                                    animate={{
                                        opacity: 1,
                                        filter: 'blur(0px)',

                                    }} exit={{
                                        opacity: 0,
                                        filter: 'blur(8px)'
                                    }} key='items-cards' layoutId='items-container' className={cn("flex flex-col gap-2 bg-zinc-900/50 border border-zinc-800/50 p-2 rounded-lg max-h-160 overflow-auto no-scrollbar")}>

                                    {headings.map((item) =>
                                        <motion.li
                                            layoutId={item.id}
                                            id={`${item.id}-card`}
                                            key={item.id}
                                        >
                                            <button 
                                                type="button"
                                                data-autofocus={selected === item.id} 
                                                onClick={() => handleSelection(item.id)} 
                                                className={cn(
                                                    "flex transition-colors items-center text-sm justify-start text-white w-64 h-auto p-3 bg-black rounded-md border border-zinc-800/50 hover:border-zinc-600 focus-visible:border-blue-500 text-left", 
                                                    selected === item.id && "border-zinc-200 hover:border-zinc-200 focus-visible:border-zinc-200"
                                                )}
                                                style={{
                                                    paddingLeft: (item.level - 1) * 16 + 12,
                                                }}
                                            >
                                                {item.text}
                                            </button>
                                        </motion.li>
                                    )}

                                </motion.ol>
                            </FocusLock>
                        }
                    </AnimatePresence>

                </motion.nav>

            </InteractionContainer>
        </MotionConfig>
    )
}
"use client";

import type React from "react";

import { cn } from "@/lib/cn";

import { motion } from "framer-motion";
import { useMemo } from "react";

const DIGIT_HEIGHT = 16;
const TOTAL_DIGITS = 10;

const TIMING_CONFIG = {
  type: "tween" as const,
  duration: 0.15,
  ease: "easeOut" as const,
};

interface TimeFlowDigitProps {
  digit: number;
  isDark: boolean;
}

const TimeFlowDigit: React.FC<TimeFlowDigitProps> = ({ digit, isDark }) => {
  const fontSize = 11.5;
  const textColor = isDark ? "text-white" : "text-gray-12";

  return (
    <div className="w-2 overflow-hidden" style={{ height: DIGIT_HEIGHT }}>
      <motion.div animate={{ y: -digit * DIGIT_HEIGHT }} transition={TIMING_CONFIG} className="flex flex-col">
        {Array.from({ length: TOTAL_DIGITS }, (_, num) => num).map((num) => (
          <span
            key={num}
            className={cn("text-center", textColor)}
            style={{
              fontSize,
              lineHeight: `${DIGIT_HEIGHT}px`,
              height: DIGIT_HEIGHT,
            }}
          >
            {num}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

interface TimeFlowProps {
  seconds: number;
  hours?: boolean;
  isDark?: boolean;
}

const extractDigit = (value: number, divisor: number, place: number): number => {
  return Math.floor(((value / divisor) % 60) / place) % 10;
};

export const TimeFlow: React.FC<TimeFlowProps> = ({ seconds, hours = true, isDark = true }) => {
  const hoursTens = useMemo(() => extractDigit(seconds, 3600, 10), [seconds]);
  const hoursOnes = useMemo(() => extractDigit(seconds, 3600, 1), [seconds]);
  const minutesTens = useMemo(() => extractDigit(seconds, 60, 10), [seconds]);
  const minutesOnes = useMemo(() => extractDigit(seconds, 60, 1), [seconds]);
  const secondsTens = useMemo(() => extractDigit(seconds, 1, 10), [seconds]);
  const secondsOnes = useMemo(() => extractDigit(seconds, 1, 1), [seconds]);
  const fontSize = 11.5;
  const textColor = isDark ? "text-white" : "text-gray-12";

  const showHours = hours || hoursOnes > 0;

  return (
    <div className="flex items-center opacity-40">
      {showHours && (
        <motion.div animate={{ width: "auto", overflow: "hidden" }} initial={{ width: showHours ? "auto" : 0 }} className="flex flex-row">
          <TimeFlowDigit digit={hoursTens} isDark={isDark} />
          <TimeFlowDigit digit={hoursOnes} isDark={isDark} />
          <span
            className={textColor}
            style={{
              fontSize,
              lineHeight: `${DIGIT_HEIGHT}px`,
            }}
          >
            :
          </span>
        </motion.div>
      )}
      <TimeFlowDigit digit={minutesTens} isDark={isDark} />
      <TimeFlowDigit digit={minutesOnes} isDark={isDark} />
      <span
        className={textColor}
        style={{
          fontSize,
          lineHeight: `${DIGIT_HEIGHT}px`,
        }}
      >
        :
      </span>
      <TimeFlowDigit digit={secondsTens} isDark={isDark} />
      <TimeFlowDigit digit={secondsOnes} isDark={isDark} />
    </div>
  );
};

"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  // Optimize scroll updates with requestAnimationFrame throttling to
  // prevent excessive re-renders and flickering near the threshold.
  const ticking = useRef(false);

  const updateScrollState = useCallback(() => {
    const scrollY = window.scrollY;

    // Visibility threshold with a small hysteresis buffer to prevent flicker
    const threshold = 300;
    const newVisible = scrollY > threshold;

    setIsVisible((prev) => {
      // Only trigger state change when crossing the threshold
      if (prev !== newVisible) return newVisible;
      return prev;
    });

    // Calculate scroll progress
    const totalHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0) {
      const progress = (scrollY / totalHeight) * 100;
      setScrollProgress(progress);
    }

    ticking.current = false;
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(updateScrollState);
        ticking.current = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Initialize state on mount (safe synchronous read of scroll position)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updateScrollState();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      ticking.current = false;
    };
  }, [updateScrollState]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Animation variants: soft fade + small vertical lift
  const variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 16,
      pointerEvents: "none" as const,
    },
    visible: {
      opacity: 1,
      y: 0,
      pointerEvents: "auto" as const,
    },
    exit: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 16,
      pointerEvents: "none" as const,
    },
  };

  // Circle path mathematics
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (scrollProgress / 100) * circumference;

  return (
    <AnimatePresence mode="wait">
      <motion.button
        key="scroll-to-top"
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
        exit="exit"
        variants={variants}
        transition={{
          duration: shouldReduceMotion ? 0.01 : 0.35,
          ease: [0.32, 0.72, 0, 1],
        }}
        onClick={scrollToTop}
        className="max-md:hidden fixed bottom-18 md:bottom-6 right-4 md:right-6 z-40 bg-transparent backdrop-blur-sm text-rose-500 p-3 shadow-xl hover:text-[#d05969] rounded-full flex items-center justify-center cursor-pointer group"
        style={{ width: "44px", height: "44px" }}
        aria-label="رفتن به بالا"
        type="button"
      >
        {/* SVG progress ring */}
        <svg className="absolute top-0 left-0 w-full h-full -rotate-90">
          <circle
            cx="22"
            cy="22"
            r={radius}
            stroke="#ECE7E3"
            strokeWidth="6"
            fill="transparent"
          />
          <motion.circle
            cx="22"
            cy="22"
            r={radius}
            stroke="#d05969"
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transition={{ duration: 0.1 }}
          />
        </svg>
        <ArrowUp
          size={18}
          className="relative z-10 group-hover:-translate-y-0.5 transition-transform duration-200"
        />
      </motion.button>
    </AnimatePresence>
  );
}

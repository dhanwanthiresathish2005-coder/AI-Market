import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function SplashScreen() {
  const description = "";
  const [showLogo, setShowLogo] = useState(false);
  const [showDescription, setShowDescription] = useState(false);

  useEffect(() => {
    const logoTimer = setTimeout(() => setShowLogo(true), 500);
    const descriptionTimer = setTimeout(() => setShowDescription(true), 2500);

    return () => {
      clearTimeout(logoTimer);
      clearTimeout(descriptionTimer);
    };
  }, []);

  const meshPoints = 50;
  const gridPoints = Array.from({ length: meshPoints }, (_, i) => i);
  const totalDuration = 20;

  return (
    <AnimatePresence>
      <motion.div
        key="splash-screen"
        className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 via-gray-950 to-[#170e28] overflow-hidden font-sans"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
      >
        {/* Background glowing mesh points */}
        <div className="absolute inset-0 z-0">
          {gridPoints.map((i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-[#a351ff]/20 blur-[1px]"
              animate={{
                opacity: [0, 0.4, 0],
                x: [
                  `${-50 + Math.random() * 100}%`,
                  `${-50 + Math.random() * 100}%`,
                ],
                y: [
                  `${-50 + Math.random() * 100}%`,
                  `${-50 + Math.random() * 100}%`,
                ],
                scale: [0.5, 1.2, 0.5],
              }}
              transition={{
                duration: totalDuration,
                repeat: Infinity,
                delay: i * (totalDuration / meshPoints),
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* Floating glowing balls */}
        <div className="absolute inset-0 z-0">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-sky-400/40 blur-3xl shadow-[0_0_40px_15px_rgba(56,189,248,0.8)]"
              style={{
                width: `${80 + Math.random() * 60}px`,
                height: `${80 + Math.random() * 60}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={{
                x: [0, Math.random() * 200 - 100],
                y: [0, Math.random() * 200 - 100],
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.9, 0.5],
              }}
              transition={{
                duration: 10 + Math.random() * 10,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* Top description sliding from top with glow */}
        <AnimatePresence>
          <motion.div
            className="absolute top-20 text-center w-full z-10"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 1,
              ease: "easeOut",
              repeat: Infinity,
              repeatType: "reverse",
            }}
          >
            <p className="text-3xl sm:text-5xl tracking-wide text-sky-400 drop-shadow-[0_0_15px_rgb(56,189,248)]">
              {description}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Logo + description */}
        <div className="relative z-10 flex flex-col items-center mt-24">
          <AnimatePresence>
            {showLogo && (
              <motion.div
                key="logo-container"
                className="flex flex-col items-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: [1, 1.05, 1] }}
                transition={{ duration: 1, ease: "easeOut" }}
              >
                {/* Logo */}
                <svg
                  className="w-64 sm:w-96 drop-shadow-[0_0_20px_#38bdf8]"
                  viewBox="0 0 100 100"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <motion.path
                    d="M50 10 C 77.6 10 90 22.4 90 50 C 90 77.6 77.6 90 50 90 C 22.4 90 10 77.6 10 50 C 10 22.4 22.4 10 50 10 Z"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: 1.5,
                      ease: "easeInOut",
                      delay: 0.5,
                    }}
                  />
                  <motion.text
                    x="50%"
                    y="50%"
                    dominantBaseline="middle"
                    textAnchor="middle"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.8,
                      delay: 0.5,
                      ease: "easeOut",
                    }}
                    style={{ fontSize: "16px" }}
                    fill="#fff"
                  >
                    Shop360
                  </motion.text>
                </svg>

                {/* Optional description below logo */}
                {showDescription && (
                  <motion.p
                    key="description"
                    className="mt-8 text-center text-xl sm:text-2xl tracking-wide text-gray-300"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.8,
                      ease: "easeOut",
                      delay: 0.5,
                    }}
                  >
                    {description}
                  </motion.p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
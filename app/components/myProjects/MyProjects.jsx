"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

const projects = [
  {
    name: "ToolQue",
    image: "/images/toolque.png",
    link: "https://apps.apple.com/us/app/toolque/id6480101842",
  },
  // {
  //   name: "Pets Spa",
  //   image: "/images/petsSpa.png",
  //   link: "https://juliepetsspa.com/",
  // },
  {
    name: "Art Gharana",
    image: "/images/artGharana.png",
    link: "https://www.artgharana.com/",
  },
  {
    name: "Engine Shark",
    image: "/images/engineshark.png",
    link: "https://www.engineshark.com/",
  },
  {
    name: "Liquid Therapy",
    image: "/images/liquidtherapy.png",
    link: "https://play.google.com/store/apps/details?id=com.liquidtherapy.liquidandroid&hl=en_IN",
  },
  {
    name: "Mo Club",
    image: "/images/moClub.png",
    link: "https://www.moclub.ie/",
  },
  {
    name: "Nesma",
    image: "/images/1787228592576.jpeg",
    link: "https://play.google.com/store/apps/details?id=com.nesma",
  },
];

const SLOT_WIDTH = 360;
const SLOT_HEIGHT = 340;

// Slot layout (2 rows x 3 cols):
// [0] [1] [2]
// [3] [4] [5]
const slotPositions = [
  { x: 0, y: 0 },
  { x: SLOT_WIDTH, y: 0 },
  { x: SLOT_WIDTH * 2, y: 0 },
  { x: 0, y: SLOT_HEIGHT },
  { x: SLOT_WIDTH, y: SLOT_HEIGHT },
  { x: SLOT_WIDTH * 2, y: SLOT_HEIGHT },
];

// Clockwise square perimeter order around the 6 slots:
// top-left (0) -> top-mid (1) -> top-right (2) -> bottom-right (5) -> bottom-mid (4) -> bottom-left (3)
const SQUARE_LOOP = [0, 1, 2, 5, 4, 3];

export default function MyProjects() {
  const count = Math.min(6, projects.length);

  // slotAssignments[slotIndex] = projectIndex currently occupying that slot
  const [slotAssignments, setSlotAssignments] = useState(() =>
    Array.from({ length: count }, (_, i) => i)
  );
  // Which position inside SQUARE_LOOP steps forward on the next tick
  const [stepIndex, setStepIndex] = useState(0);
  const [hovered, setHovered] = useState(null);
  const [isDesktop, setIsDesktop] = useState(false);

  const isMobile = !isDesktop;

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1120);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!isDesktop || hovered !== null || count < 2) return;

    const timer = setInterval(() => {
      setSlotAssignments((prev) => {
        const next = [...prev];
        const loop = SQUARE_LOOP.filter((idx) => idx < count);
        if (loop.length < 2) return prev;

        // Swap the card at the current loop slot with the next loop slot
        // so one card moves into the open/next square spot at a time
        const currLoopPos = stepIndex % loop.length;
        const nextLoopPos = (currLoopPos + 1) % loop.length;

        const fromSlot = loop[currLoopPos];
        const toSlot = loop[nextLoopPos];

        const temp = next[toSlot];
        next[toSlot] = next[fromSlot];
        next[fromSlot] = temp;

        return next;
      });

      setStepIndex((prev) => prev + 1);
    }, 850);

    return () => clearInterval(timer);
  }, [hovered, isDesktop, count, stepIndex]);

  // Build a lookup: projectIdx -> current slotIndex so each card animates to its slot
  const projectToSlot = {};
  slotAssignments.forEach((projectIdx, slotIdx) => {
    projectToSlot[projectIdx] = slotIdx;
  });

  return (
    <section className="py-24 overflow-x-clip" id="projects">
      <h2 className="mb-0 text-center text-5xl font-bold">Featured Projects</h2>

      <div className="mt-4 mb-16 flex justify-center px-4">
        <svg
          width="720"
          height="20"
          viewBox="0 0 220 20"
          className="max-w-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="fadeLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0" />
              <stop offset="15%" stopColor="var(--primary)" stopOpacity="1" />
              <stop offset="85%" stopColor="var(--primary)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M5 11 C55 15 165 15 215 11"
            stroke="url(#fadeLine)"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>

      <div
        className={
          isDesktop
            ? "relative mx-auto h-[650px] w-[1050px]"
            : "grid grid-cols-1 sm:grid-cols-2 gap-6 px-4 max-w-6xl mx-auto"
        }
      >
        {Array.from({ length: count }, (_, projectIdx) => {
          const project = projects[projectIdx];
          const currentSlot = projectToSlot[projectIdx] ?? projectIdx;
          const isActive = isMobile || hovered === projectIdx;

          return (
            <motion.div
              key={projectIdx}
              onHoverStart={() => setHovered(projectIdx)}
              onHoverEnd={() => setHovered(null)}
              initial={
                isDesktop
                  ? {
                      x: slotPositions[currentSlot].x,
                      y: slotPositions[currentSlot].y,
                    }
                  : false
              }
              animate={
                isDesktop
                  ? {
                      x: slotPositions[currentSlot].x,
                      y: slotPositions[currentSlot].y,
                    }
                  : {}
              }
              transition={{
                duration: 0.55,
                ease: "easeInOut",
              }}
              whileHover={isDesktop ? { scale: 1.04 } : {}}
              style={{
                zIndex: hovered === projectIdx ? 10 : 1,
              }}
              className={`group overflow-hidden rounded-[28px] shadow-2xl cursor-pointer ${
                isDesktop
                  ? "absolute h-[300px] w-[330px]"
                  : "relative h-[240px] sm:h-[260px] w-full"
              }`}
            >
              <Image
                src={project.image}
                alt={project.name}
                fill
                sizes={isDesktop ? "330px" : "(max-width: 640px) 100vw, 50vw"}
                className="object-cover duration-700 group-hover:scale-110"
              />

              {/* Dark Overlay */}
              <div
                className={`absolute inset-0 transition-all duration-500 ${
                  isDesktop
                    ? "bg-black/0 group-hover:bg-black/55"
                    : "bg-black/50"
                }`}
              />

              {/* Subtle Inner Glow */}
              <div
                className={`pointer-events-none absolute -inset-1 rounded-[28px] transition duration-500 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-cyan-500/20 blur-2xl ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Project Link & Label */}
              <motion.a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                animate={{
                  y: isActive ? 0 : 30,
                  opacity: isActive ? 1 : 0,
                }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0 z-20 flex flex-col justify-end p-8"
              >
                <h3 className="text-3xl font-bold text-white">{project.name}</h3>
                <p className="mt-2 text-white/80">View Project →</p>
              </motion.a>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

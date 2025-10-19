"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { HalomotButton } from "./halomot-button";

const projects = [
  {
    name: "Fluxus",
    quote:
      "A personal AI-powered health and productivity dashboard where users can track habits, mood, steps, and daily goals in a simple, private interface. Designed as an extensible foundation, Fluxus will later integrate AI to analyze patterns and provide tailored recommendations.",
    designation: "Node.js Project",
    src: "/AIFluxusPreview.png",
    buttonText: "Private Beta",
  },
  {
    name: "QuantGPT",
    quote:
      "A multi-model AI chat platform that lets users switch seamlessly between models from OpenAI, Google, xAI and many more within a single interface. It also enables side-by-side chat comparisons, making it easy to analyze and contrast model responses in real time.",
    designation: "Node.js Project",
    src: "/quantGPTPreview.png",
    buttonText: "Visit Website",
    link: "https://ai.malatom.com/quantgpt/",
  },
  {
    name: "AI Smart Email Assistant",
    quote:
      "An AI-powered tool that analyzes the tone of any email, summarizes it concisely, and suggests a professional response. It uses natural language processing with GPT-4 to understand and generate human-like replies instantly.",
    designation: "Python Project",
    src: "/AISmartEmailAssistantPreview.png",
    zip: "/projects/smart-email-assistant.zip",
    buttonText: "Download App",
  },
  {
    name: "AI Meeting Assistant",
    quote:
      "A web-based app that transcribes audio or video meetings, summarizes the conversation, and generates clean, structured meeting notes. It combines GPT-4o Transcribe for transcription and GPT-4o for summarization with a real-time progress interface.",
    designation: "Python Project",
    src: "/AIMeetingSummaryAssistantPreview.png",
    zip: "/projects/meeting-summary-assistant.zip",
    buttonText: "Download App",
  },
];

export function ProjectShowcase() {
  const [active, setActive] = useState(0);
  const componentRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Blur/animate effect for info
  const [infoKey, setInfoKey] = useState(0);
  const handleNext = () => {
    setInfoKey((k) => k + 1);
    setActive((prev) => (prev + 1) % projects.length);
  };
  const handlePrev = () => {
    setInfoKey((k) => k + 1);
    setActive((prev) => (prev - 1 + projects.length) % projects.length);
  };
  const isActive = (index: number) => index === active;
  const getTilt = (index: number) => {
    if (isActive(index)) return 0;
    return index === 0 ? -10 : 10;
  };

  return (
    <div ref={componentRef} className="w-full mx-auto antialiased font-sans py-8 pb-8">
      <div className={`relative ${isMobile ? "flex flex-col gap-8 items-center" : "flex flex-row gap-12 items-stretch"}`} style={{ minHeight: isMobile ? undefined : '350px' }}>
        {/* Images on the left or top */}
        <div className={`relative ${isMobile ? "w-full max-w-xs mx-auto" : "flex-1 min-w-[320px] max-w-[480px] flex items-center justify-center"}`}>
          <div className="relative w-full" style={{ paddingTop: isMobile ? "100%" : "70%" }}>
            <AnimatePresence>
              {projects.map((project, index) => (
                <motion.div
                  key={project.src}
                  initial={{ opacity: 0, scale: 0.9, z: -100, rotate: 0 }}
                  animate={{
                    opacity: isActive(index) ? 1 : 0.7,
                    scale: isActive(index) ? 1 : 0.95,
                    z: isActive(index) ? 0 : -100,
                    rotate: isActive(index) ? 0 : getTilt(index),
                    zIndex: isActive(index) ? 999 : 998,
                    y: isActive(index) ? [0, -40, 0] : 30,
                  }}
                  exit={{ opacity: 0, scale: 0.9, z: 100, rotate: 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className={`absolute inset-0 origin-bottom ${isActive(index) ? '' : 'pointer-events-none'}`}
                  style={{
                    filter: isActive(index) ? "" : "blur(2px)",
                    left: isActive(index) ? 0 : (index === (active + 1) % projects.length ? "-4%" : "4%"),
                    width: isActive(index) ? "100%" : "92%",
                  }}
                >
                  <div className="relative h-full w-full rounded-2xl overflow-hidden border-2 border-gray-700 shadow-lg">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                      src={project.src}
                      alt={project.name}
                      style={{ objectFit: "cover", width: "100%", height: "100%", borderRadius: '1rem' }}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        {/* Text and buttons on the right or below */}
        <div className={`flex flex-col justify-center ${isMobile ? "w-full max-w-xs mx-auto items-center text-center mt-6" : "flex-1 py-4 w-full max-w-xl"}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={infoKey + '-' + active}
              initial={{ opacity: 0, filter: "blur(8px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(8px)" }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
            >
              <h3 className="font-bold text-3xl text-white mb-2">{projects[active].name}</h3>
              <p className="text-lg text-gray-300 mb-2">{projects[active].designation}</p>
              <motion.p className="text-base text-gray-200 mb-6">
                {projects[active].quote}
              </motion.p>
            </motion.div>
          </AnimatePresence>
          <div className={`flex ${isMobile ? "flex-col gap-4 w-full" : "gap-4 w-full"}`}>
            <HalomotButton
              inscription="Previous"
              onClick={handlePrev}
              fixedWidth="140px"
              gradient="linear-gradient(to right, #6366f1, #a21caf)"
              backgroundColor="#000"
              textColor="#fff"
              outerBorderRadius="0.5rem"
              innerBorderRadius="0.5rem"
              hoverTextColor="#fff"
            />
            <HalomotButton
              inscription="Next"
              onClick={handleNext}
              fixedWidth="140px"
              gradient="linear-gradient(to right, #6366f1, #a21caf)"
              backgroundColor="#000"
              textColor="#fff"
              outerBorderRadius="0.5rem"
              innerBorderRadius="0.5rem"
              hoverTextColor="#fff"
            />
            <HalomotButton
              inscription={projects[active].buttonText || "Download App"}
              onClick={() => {
                if (projects[active].zip) {
                  const a = document.createElement('a');
                  a.href = projects[active].zip;
                  a.download = '';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                }
              }}
              fixedWidth="180px"
              gradient="linear-gradient(to right, #ec4899, #ef4444)"
              backgroundColor="#000"
              textColor="#fff"
              outerBorderRadius="0.5rem"
              innerBorderRadius="0.5rem"
              hoverTextColor="#fff"
            />
          </div>
        </div>
      </div>
    </div>
  );
} 
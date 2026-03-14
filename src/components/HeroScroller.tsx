"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const flavorData = [
  { id: "mango", title: "TROPICAL MANGO", subtitle: "Sweet & Vibrant", color: "#FF9800", bgColor: "#E65100" },
  { id: "citrus", title: "CITRUS BLAST", subtitle: "Zesty & Refreshing", color: "#CDDC39", bgColor: "#B2A300" },
  { id: "berry", title: "WILD BERRY", subtitle: "Deep & Bold", color: "#3F51B5", bgColor: "#311B92" },
  { id: "guava", title: "PINK GUAVA", subtitle: "Smooth & Exotic", color: "#E91E63", bgColor: "#880E4F" },
  { id: "kiwi", title: "ELECTRIC KIWI", subtitle: "Neon & Tart", color: "#7FFF00", bgColor: "#1B5E20" }
];

const flavors = flavorData.map(f => f.id);
const framesPerFlavor = 192;
const totalFrames = flavors.length * framesPerFlavor;

export default function HeroScroller() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState(0);
  const [loadingComplete, setLoadingComplete] = useState(false);
  
  const imagesRef = useRef<HTMLImageElement[]>([]);

  // 1. Preload all frames on mount
  useEffect(() => {
    let loadedCount = 0;
    const imagesToLoad: HTMLImageElement[] = [];

    flavors.forEach((flavor) => {
      for (let i = 0; i < framesPerFlavor; i++) {
        const img = new Image();
        const frameNumber = i.toString().padStart(4, "0");
        img.src = `/assets/videos/${flavor}/${frameNumber}.webp`;
        
        img.onload = () => {
          loadedCount++;
          setImagesLoaded(loadedCount);
          if (loadedCount === totalFrames) {
            setLoadingComplete(true);
          }
        };
        
        imagesToLoad.push(img);
      }
    });

    imagesRef.current = imagesToLoad;
  }, []);

  // 2. Setup GSAP ScrollTrigger for Canvas & Text Overlays
  useGSAP(() => {
    if (!loadingComplete) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const firstImage = imagesRef.current[0];
    if (firstImage) {
      ctx.drawImage(firstImage, 0, 0, canvas.width, canvas.height);
    }

    const playhead = { frame: 0 };

    // Create a master timeline linked to ScrollTrigger
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: `+=${totalFrames * 15}px`, // ~14,400px scroll length
        pin: true,
        scrub: 1.5, // 1.5s smoothing
        onUpdate: (self) => {
          let targetFrame = Math.floor(self.progress * (totalFrames - 1));
          targetFrame = Math.max(0, Math.min(targetFrame, totalFrames - 1));
          
          if (targetFrame !== playhead.frame) {
            playhead.frame = targetFrame;
            const img = imagesRef.current[targetFrame];
            if (img) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            }
          }
        },
      }
    });

    // Sequence the text overlays along the scroll progress (0 to 1)
    const sectionDuration = 1 / flavors.length;
    
    // Hide all texts initially
    gsap.set(textRefs.current, { opacity: 0, scale: 0.8, y: 50 });

    flavorData.forEach((flavor, index) => {
      const el = textRefs.current[index];
      if (!el) return;

      const startTime = index * sectionDuration;
      const midTime = startTime + (sectionDuration / 2);
      const endTime = (index + 1) * sectionDuration;

      // Animate In (Fade + Scale Up)
      tl.to(el, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: sectionDuration * 0.2, // Fast enter
        ease: "power2.out"
      }, startTime + (sectionDuration * 0.1));

      // Animate Out (Fade + Scale Down)
      tl.to(el, {
        opacity: 0,
        scale: 0.9,
        y: -30,
        duration: sectionDuration * 0.2, // Fast exit
        ease: "power2.in"
      }, endTime - (sectionDuration * 0.2));

      // Smooth Background Color Transition to the next flavor
      if (index < flavorData.length - 1) {
        tl.to(containerRef.current, {
          backgroundColor: flavorData[index + 1].bgColor,
          duration: sectionDuration * 0.5,
          ease: "none"
        }, midTime);
      }
    });

  }, { scope: containerRef, dependencies: [loadingComplete] });

  // 3. Render section
  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-screen overflow-hidden flex items-center justify-center font-sans tracking-tighter"
      style={{ backgroundColor: flavorData[0].bgColor }}
    >
      {/* Loading Overlay */}
      {!loadingComplete && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center text-white" style={{ backgroundColor: flavorData[0].bgColor }}>
          <div className="text-2xl font-bold mb-4 font-sans tracking-tight">Loading Assets...</div>
          <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white transition-all duration-200 ease-linear" 
              style={{ width: `${(imagesLoaded / totalFrames) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* HTML Text Overlays */}
      <div className="absolute inset-0 w-full h-full pointer-events-none flex items-center justify-between px-24 z-20">
        {flavorData.map((flavor, i) => (
          <div 
            key={flavor.id}
            ref={el => { textRefs.current[i] = el; }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl flex flex-col items-start justify-center text-white"
          >
           <h2 
              className="text-[12vw] font-black leading-none uppercase mix-blend-overlay opacity-80"
              style={{ 
                WebkitTextStroke: `4px ${flavor.color}`, 
                color: 'transparent',
                textShadow: `0 0 40px ${flavor.color}80`  
              }}
            >
              {flavor.title}
            </h2>
            <p className="text-4xl mt-4 font-medium tracking-wide" style={{ color: flavor.color }}>
              {flavor.subtitle}
            </p>
          </div>
        ))}
      </div>

      {/* The Scrubber Canvas */}
      <canvas 
        ref={canvasRef}
        width={1280}
        height={720}
        className="object-cover w-full h-full max-w-none opacity-90 mix-blend-screen z-10"
        style={{ aspectRatio: "16/9" }}
      />
    </div>
  );
}

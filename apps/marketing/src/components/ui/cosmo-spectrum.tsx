"use client";

"use client"

import { useEffect, useRef } from "react"

// Extend window type for GSAP
declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
  }
}

interface CosmicSpectrumProps {
  color?:
    | "original"
    | "blue-pink"
    | "blue-orange"
    | "sunset"
    | "purple"
    | "monochrome"
    | "pink-purple"
    | "blue-black"
    | "beige-black"
    | "prism"
  blur?: boolean
}

export function CosmicSpectrum({ color = "original", blur = false }: CosmicSpectrumProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const colorThemes = {
    original: ["#340B05", "#0358F7", "#5092C7", "#E1ECFE", "#FFD400", "#FA3D1D", "#FD02F5", "#FFC0FD"],
    "blue-pink": ["#1E3A8A", "#3B82F6", "#A855F7", "#EC4899", "#F472B6", "#F9A8D4", "#FBCFE8", "#FDF2F8"],
    "blue-orange": ["#1E40AF", "#3B82F6", "#60A5FA", "#FFFFFF", "#FED7AA", "#FB923C", "#EA580C", "#9A3412"],
    sunset: ["#FEF3C7", "#FCD34D", "#F59E0B", "#D97706", "#B45309", "#92400E", "#78350F", "#451A03"],
    purple: ["#F3E8FF", "#E9D5FF", "#D8B4FE", "#C084FC", "#A855F7", "#9333EA", "#7C3AED", "#6B21B6"],
    monochrome: ["#1A1A1A", "#404040", "#666666", "#999999", "#CCCCCC", "#E5E5E5", "#F5F5F5", "#FFFFFF"],
    "pink-purple": ["#FDF2F8", "#FCE7F3", "#F9A8D4", "#F472B6", "#EC4899", "#BE185D", "#831843", "#500724"],
    "blue-black": ["#000000", "#0F172A", "#1E293B", "#334155", "#475569", "#64748B", "#94A3B8", "#CBD5E1"],
    "beige-black": ["#FEF3C7", "#F59E0B", "#D97706", "#92400E", "#451A03", "#1C1917", "#0C0A09", "#000000"],
    prism: ["#1a0f2e", "#2d1b69", "#4338ca", "#6366f1", "#8b5cf6", "#a855f7", "#c084fc", "#e879f9"]
  }

  const currentColors = colorThemes[color]

  useEffect(() => {
    // Load external scripts for animation
    const loadScript = (src: string) => {
      return new Promise((resolve, reject) => {
        const script = document.createElement("script")
        script.src = src
        script.onload = resolve
        script.onerror = reject
        document.head.appendChild(script)
      })
    }

    const initAnimation = async () => {
      try {
        // Load GSAP
        await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js")

        if (!window.gsap) {
          console.error("GSAP failed to load")
          return
        }

        const { gsap } = window

        if (!containerRef.current) return

        // Simple animation for footer context - just show the bars with a gentle wave effect
        const container = containerRef.current
        const svgContainer = container.querySelector(".svg-container") as HTMLElement
        
        if (svgContainer) {
          // Show the SVG immediately
          gsap.set(svgContainer, { opacity: 1, scaleY: 1, y: 0 })
          
          // Add a subtle wave animation
          const paths = svgContainer.querySelectorAll("path")
          paths.forEach((path, index) => {
            gsap.to(path, {
              scale: 1.02,
              duration: 2 + index * 0.1,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              delay: index * 0.2
            })
          })
        }
      } catch (error) {
        console.error("Animation initialization failed:", error)
      }
    }

    initAnimation()
  }, [])

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      {/* SVG Container - Show immediately for footer with expanded height */}
      <div
        className="svg-container absolute inset-0 w-full h-full opacity-100"
        style={{
          transformOrigin: "bottom",
          willChange: "transform, opacity, filter",
          minHeight: "100vh" // Ensure it fills the expanded area
        }}
      >
        <svg className="w-full h-full" viewBox="0 0 1567 584" preserveAspectRatio="none" fill="none">
          <g clipPath="url(#clip)" filter={blur ? "url(#blur)" : undefined}>
            <path d="M1219 584H1393V0H1219V584Z" fill="url(#grad0)" />
            <path d="M1045 584H1219V0H1045V584Z" fill="url(#grad1)" />
            <path d="M348 584H174L174 0H348L348 584Z" fill="url(#grad2)" />
            <path d="M522 584H348L348 0H522L522 584Z" fill="url(#grad3)" />
            <path d="M697 584H522L522 0H697L697 584Z" fill="url(#grad4)" />
            <path d="M870 584H1045V0H870V584Z" fill="url(#grad5)" />
            <path d="M870 584H697L697 0H870L870 584Z" fill="url(#grad6)" />
            <path d="M174 585H0.000183105L-3.75875e-06 0H174L174 585Z" fill="url(#grad7)" />
            <path d="M1393 584H1567V0H1393V584Z" fill="url(#grad8)" />
          </g>
          <defs>
            <filter
              id="blur"
              x="-30"
              y="-30"
              width="1627"
              height="644"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="15" result="effect1_foregroundBlur" />
            </filter>
            {Array.from({ length: 9 }, (_, i) => (
              <linearGradient
                key={i}
                id={`grad${i}`}
                x1="50%"
                y1="100%"
                x2="50%"
                y2="0%"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor={currentColors[0]} />
                <stop offset="0.182709" stopColor={currentColors[1]} />
                <stop offset="0.283673" stopColor={currentColors[2]} />
                <stop offset="0.413484" stopColor={currentColors[3]} />
                <stop offset="0.586565" stopColor={currentColors[4]} />
                <stop offset="0.682722" stopColor={currentColors[5]} />
                <stop offset="0.802892" stopColor={currentColors[6]} />
                <stop offset="1" stopColor={currentColors[7]} stopOpacity="0" />
              </linearGradient>
            ))}
            <clipPath id="clip">
              <rect width="1567" height="584" fill="white" />
            </clipPath>
          </defs>
        </svg>
      </div>
    </div>
  )
}

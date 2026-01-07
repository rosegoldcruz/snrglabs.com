"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import Image from "next/image"

export function HeroOrb() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 25, stiffness: 150 }
  const x = useSpring(mouseX, springConfig)
  const y = useSpring(mouseY, springConfig)

  const rotateX = useTransform(y, [-200, 200], [15, -15])
  const rotateY = useTransform(x, [-200, 200], [-15, 15])

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)

    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    if (isMobile) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      mouseX.set(e.clientX - centerX)
      mouseY.set(e.clientY - centerY)
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [isMobile, mouseX, mouseY])

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[350px] md:h-[550px] flex items-center justify-center mt-8 md:mt-16"
    >
      <motion.div style={isMobile ? {} : { rotateX, rotateY }} className="relative w-56 h-56 md:w-96 md:h-96">
        {/* Outer glow rings */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(139,92,246,0.4) 0%, transparent 70%)",
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 4,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="absolute inset-0 rounded-full border-2 border-purple-500/50"
          style={{
            boxShadow: "0 0 30px rgba(139,92,246,0.3), inset 0 0 30px rgba(139,92,246,0.1)",
          }}
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 30,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />

        {/* Secondary pulsing ring */}
        <motion.div
          className="absolute inset-2 rounded-full border border-cyan-500/30"
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />

        {/* Third ring with opposite animation */}
        <motion.div
          className="absolute inset-4 rounded-full border border-orange-500/20"
          animate={{
            rotate: -360,
            scale: [1.05, 1, 1.05],
          }}
          transition={{
            rotate: { duration: 25, repeat: Number.POSITIVE_INFINITY, ease: "linear" },
            scale: { duration: 4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" },
          }}
        />

        <motion.div
          className="absolute inset-8 md:inset-12 rounded-full overflow-hidden flex items-center justify-center"
          animate={{
            scale: [1, 1.02, 1],
          }}
          transition={{
            duration: 2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          {/* Glow behind logo */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/30 via-cyan-600/20 to-orange-500/30 rounded-full blur-xl" />

          {/* Logo */}
          <Image
            src="/images/snrglabs.png"
            alt="SNRG Labs"
            width={280}
            height={280}
            className="relative z-10 w-full h-full object-contain p-2"
          />

          {/* Inner shimmer overlay */}
          <motion.div
            className="absolute inset-0 z-20"
            style={{
              background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 50%)",
            }}
            animate={{
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 3,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />
        </motion.div>

        {/* Floating particles on orbital path */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 md:w-3 md:h-3 rounded-full"
            style={{
              left: `${50 + Math.cos((i * Math.PI * 2) / 8) * 48}%`,
              top: `${50 + Math.sin((i * Math.PI * 2) / 8) * 48}%`,
              background: i % 3 === 0 ? "#22d3ee" : i % 3 === 1 ? "#a855f7" : "#f97316",
              boxShadow:
                i % 3 === 0
                  ? "0 0 10px #22d3ee, 0 0 20px #22d3ee50"
                  : i % 3 === 1
                    ? "0 0 10px #a855f7, 0 0 20px #a855f750"
                    : "0 0 10px #f97316, 0 0 20px #f9731650",
            }}
            animate={{
              y: [0, -10, 0],
              opacity: [0.4, 1, 0.4],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 2 + i * 0.3,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: i * 0.15,
            }}
          />
        ))}
      </motion.div>

      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(139,92,246,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139,92,246,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />
    </div>
  )
}

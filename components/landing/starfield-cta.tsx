"use client"

import { useRef, useEffect, useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

interface Star {
  x: number
  y: number
  z: number
  px: number
  py: number
}

export function StarfieldCTA() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const animationRef = useRef<number>()
  const starsRef = useRef<Star[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
    resize()
    window.addEventListener("resize", resize)

    // Initialize stars
    const numStars = 200
    starsRef.current = Array.from({ length: numStars }, () => ({
      x: Math.random() * canvas.offsetWidth - canvas.offsetWidth / 2,
      y: Math.random() * canvas.offsetHeight - canvas.offsetHeight / 2,
      z: Math.random() * 1000,
      px: 0,
      py: 0,
    }))

    const animate = () => {
      if (!ctx || !canvas) return

      ctx.fillStyle = "rgba(0, 0, 0, 0.2)"
      ctx.fillRect(0, 0, canvas.offsetWidth, canvas.offsetHeight)

      const centerX = canvas.offsetWidth / 2
      const centerY = canvas.offsetHeight / 2
      const speed = isHovered ? 20 : 2

      starsRef.current.forEach((star) => {
        star.z -= speed

        if (star.z <= 0) {
          star.x = Math.random() * canvas.offsetWidth - centerX
          star.y = Math.random() * canvas.offsetHeight - centerY
          star.z = 1000
          star.px = 0
          star.py = 0
        }

        const sx = (star.x / star.z) * 500 + centerX
        const sy = (star.y / star.z) * 500 + centerY

        if (star.px !== 0) {
          ctx.beginPath()
          ctx.moveTo(star.px, star.py)
          ctx.lineTo(sx, sy)

          const brightness = (1000 - star.z) / 1000
          const alpha = isHovered ? brightness * 0.8 : brightness * 0.4
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`
          ctx.lineWidth = isHovered ? brightness * 3 : brightness * 1.5
          ctx.stroke()
        }

        star.px = sx
        star.py = sy
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", resize)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [isHovered])

  return (
    <section id="request-access" className="relative py-32 md:py-48 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex justify-center mb-6">
            <Image src="/images/snrglabs.png" alt="SNRG Labs" width={80} height={80} className="rounded-xl" />
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-8">
            <span className="text-sm text-cyan-400">Systems Network Research Group</span>
          </div>

          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 max-w-4xl mx-auto leading-tight">
            Enter the Future of
            <span className="bg-gradient-to-r from-cyan-400 via-cyan-300 to-orange-400 bg-clip-text text-transparent">
              {" "}
              AI Creation
            </span>
          </h2>

          <p className="text-xl text-neutral-400 mb-12 max-w-2xl mx-auto">
            Join the private beta and be among the first to deploy intelligent systems with AEON — the flagship AI
            orchestration platform from SNRG Labs
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/studio">
              <motion.button
                className="relative group px-8 py-4 text-lg font-semibold text-black bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full overflow-hidden"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  Launch AEON
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-orange-500 to-cyan-500"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.button>
            </Link>

            <Link href="#request-access">
              <motion.button
                className="px-8 py-4 text-lg font-medium text-white bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Request Access
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />
    </section>
  )
}

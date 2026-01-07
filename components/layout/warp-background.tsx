"use client"

import { useRef, useEffect, useCallback } from "react"

interface Star {
  x: number
  y: number
  z: number
  px: number
  py: number
}

export default function WarpBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const starsRef = useRef<Star[]>([])

  const initStars = useCallback((width: number, height: number) => {
    const numStars = 400
    starsRef.current = Array.from({ length: numStars }, () => ({
      x: Math.random() * width - width / 2,
      y: Math.random() * height - height / 2,
      z: Math.random() * 1500,
      px: 0,
      py: 0,
    }))
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth * window.devicePixelRatio
      canvas.height = window.innerHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
      initStars(window.innerWidth, window.innerHeight)
    }
    resize()
    window.addEventListener("resize", resize)

    const animate = () => {
      if (!ctx || !canvas) return

      const width = window.innerWidth
      const height = window.innerHeight

      // Subtle fade for trail effect
      ctx.fillStyle = "rgba(0, 0, 0, 0.15)"
      ctx.fillRect(0, 0, width, height)

      const centerX = width / 2
      const centerY = height / 2
      const speed = 8 // Constant warp speed

      starsRef.current.forEach((star) => {
        star.z -= speed

        if (star.z <= 0) {
          star.x = Math.random() * width - centerX
          star.y = Math.random() * height - centerY
          star.z = 1500
          star.px = 0
          star.py = 0
        }

        const sx = (star.x / star.z) * 600 + centerX
        const sy = (star.y / star.z) * 600 + centerY

        if (star.px !== 0 && sx > 0 && sx < width && sy > 0 && sy < height) {
          const brightness = (1500 - star.z) / 1500
          const alpha = brightness * 0.6

          // Create gradient from purple to cyan
          const gradient = ctx.createLinearGradient(star.px, star.py, sx, sy)
          gradient.addColorStop(0, `rgba(139, 92, 246, ${alpha * 0.3})`)
          gradient.addColorStop(0.5, `rgba(168, 85, 247, ${alpha * 0.6})`)
          gradient.addColorStop(1, `rgba(34, 211, 238, ${alpha})`)

          ctx.beginPath()
          ctx.moveTo(star.px, star.py)
          ctx.lineTo(sx, sy)
          ctx.strokeStyle = gradient
          ctx.lineWidth = brightness * 2.5
          ctx.stroke()

          // Add glow at the tip
          if (brightness > 0.7) {
            ctx.beginPath()
            ctx.arc(sx, sy, brightness * 2, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.5})`
            ctx.fill()
          }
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
  }, [initStars])

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />
      {/* Radial vignette overlay */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 70%, rgba(0,0,0,0.8) 100%)",
        }}
      />
      {/* Top gradient fade for navbar */}
      <div
        className="fixed top-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          zIndex: 1,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 100%)",
        }}
      />
    </>
  )
}

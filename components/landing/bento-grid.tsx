"use client"

import type React from "react"

import { useRef, useState } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { Shield, Layers, Workflow, Brain, Cloud, BarChart3 } from "lucide-react"

interface BentoCardProps {
  title: string
  description: string
  icon: React.ReactNode
  className?: string
  gradient: string
}

function BentoCard({ title, description, icon, className = "", gradient }: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 20, stiffness: 300 }
  const x = useSpring(mouseX, springConfig)
  const y = useSpring(mouseY, springConfig)

  const rotateX = useTransform(y, [-100, 100], [10, -10])
  const rotateY = useTransform(x, [-100, 100], [-10, 10])

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    mouseX.set(e.clientX - centerX)
    mouseY.set(e.clientY - centerY)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
    setIsHovered(false)
  }

  return (
    <motion.div
      ref={ref}
      className={`relative group ${className}`}
      style={{ perspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="relative h-full p-6 md:p-8 rounded-3xl bg-neutral-900/50 border border-white/5 overflow-hidden"
        style={{
          rotateX: isHovered ? rotateX : 0,
          rotateY: isHovered ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Spotlight effect */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(400px circle at ${x.get() + 150}px ${y.get() + 150}px, rgba(139,92,246,0.15), transparent 60%)`,
          }}
        />

        {/* Border glow on hover */}
        <motion.div
          className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `linear-gradient(135deg, ${gradient})`,
            padding: "1px",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "xor",
            WebkitMaskComposite: "xor",
          }}
        />

        <div className="relative z-10">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 bg-gradient-to-br ${gradient}`}>
            {icon}
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
          <p className="text-neutral-400 text-sm leading-relaxed">{description}</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

const features = [
  {
    title: "Agent Orchestration",
    description:
      "Design and coordinate multiple AI agents that communicate, collaborate, and execute complex tasks autonomously.",
    icon: <Brain className="w-6 h-6 text-white" />,
    gradient: "from-purple-500 to-indigo-500",
    className: "md:col-span-2",
  },
  {
    title: "Automation Workflows",
    description: "Build sophisticated multi-step workflows with visual builders and code-first options.",
    icon: <Workflow className="w-6 h-6 text-white" />,
    gradient: "from-cyan-500 to-blue-500",
    className: "",
  },
  {
    title: "Real-Time Analytics",
    description: "Monitor agent performance, system health, and business metrics with live dashboards.",
    icon: <BarChart3 className="w-6 h-6 text-white" />,
    gradient: "from-green-500 to-emerald-500",
    className: "",
  },
  {
    title: "Modular Architecture",
    description:
      "Plug-and-play components that scale independently. Add or remove capabilities without system rewrites.",
    icon: <Layers className="w-6 h-6 text-white" />,
    gradient: "from-pink-500 to-rose-500",
    className: "",
  },
  {
    title: "Cloud Deployment",
    description:
      "Deploy anywhere with container-native infrastructure. Auto-scaling, load balancing, and zero-downtime updates.",
    icon: <Cloud className="w-6 h-6 text-white" />,
    gradient: "from-orange-500 to-amber-500",
    className: "",
  },
  {
    title: "Enterprise Security",
    description: "SOC 2 compliant architecture with end-to-end encryption, RBAC, and comprehensive audit logging.",
    icon: <Shield className="w-6 h-6 text-white" />,
    gradient: "from-violet-500 to-purple-500",
    className: "md:col-span-2",
  },
]

export function BentoGrid() {
  return (
    <section id="features" className="relative py-24 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">The AEON Platform</h2>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            A complete infrastructure for building, deploying, and operating intelligent systems at scale
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
          {features.map((feature, i) => (
            <BentoCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}

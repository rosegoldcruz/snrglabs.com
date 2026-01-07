"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { Bot, Video, ImageIcon, AudioLines, FileText, Wand2, Sparkles } from "lucide-react"

const agents = [
  {
    name: "VisualGenerator",
    role: "Creates stunning visuals from text descriptions",
    icon: ImageIcon,
    color: "from-purple-500 to-indigo-500",
  },
  {
    name: "VideoComposer",
    role: "Orchestrates multi-scene video generation",
    icon: Video,
    color: "from-cyan-500 to-blue-500",
  },
  {
    name: "AudioSynthesizer",
    role: "Generates music, voiceovers, and sound effects",
    icon: AudioLines,
    color: "from-pink-500 to-rose-500",
  },
  {
    name: "ScriptWriter",
    role: "Crafts compelling narratives and scripts",
    icon: FileText,
    color: "from-green-500 to-emerald-500",
  },
  {
    name: "StyleTransfer",
    role: "Applies artistic styles across media",
    icon: Wand2,
    color: "from-orange-500 to-yellow-500",
  },
  {
    name: "Orchestrator",
    role: "Coordinates all agents for complex tasks",
    icon: Bot,
    color: "from-violet-500 to-purple-500",
  },
]

export function AgentsSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])
  const y = useTransform(scrollYProgress, [0, 0.2], [100, 0])

  return (
    <section id="agents" ref={containerRef} className="relative py-24 md:py-32 overflow-hidden">
      {/* Neural connection lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
        <motion.path
          d="M0,200 Q400,100 800,200 T1600,200"
          stroke="url(#gradient1)"
          strokeWidth="2"
          fill="none"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      </svg>

      <motion.div style={{ opacity, y }} className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-6"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400">AI Agent Network</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">Meet Your Agents</h2>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Specialized AI agents that work together to bring your creative vision to life
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent, i) => (
            <motion.div
              key={agent.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="group relative p-6 rounded-2xl bg-neutral-900/50 border border-white/5 hover:border-white/10 transition-all"
            >
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${agent.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <agent.icon className="w-7 h-7 text-white" />
              </div>

              <h3 className="text-xl font-semibold text-white mb-2 font-mono">{agent.name}</h3>
              <p className="text-neutral-400 text-sm">{agent.role}</p>

              {/* Status indicator */}
              <div className="absolute top-6 right-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-neutral-500">Active</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

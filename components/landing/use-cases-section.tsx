"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { TrendingUp, LineChart, Bot, Database, Cpu, Zap } from "lucide-react"

const useCases = [
  {
    name: "Algorithmic Trading Systems",
    description:
      "Example workload: Autonomous trading agents with real-time market analysis, risk management, and execution capabilities supported by the platform architecture.",
    icon: TrendingUp,
    color: "from-green-500 to-emerald-500",
    features: ["ATOM Module", "Options Analytics", "Position Sizing"],
  },
  {
    name: "Market Analytics & Data Processing",
    description:
      "Example workload: Process and analyze market data streams with intelligent pattern recognition and predictive modeling.",
    icon: LineChart,
    color: "from-blue-500 to-cyan-500",
    features: ["Real-time Feeds", "Technical Analysis", "Sentiment Tracking"],
  },
  {
    name: "Autonomous Agent Applications",
    description: "Build and deploy general-purpose AI agents that learn, adapt, and execute complex multi-step tasks.",
    icon: Bot,
    color: "from-purple-500 to-violet-500",
    features: ["Multi-Agent Systems", "Task Planning", "Self-Improvement"],
  },
  {
    name: "Data Pipeline Orchestration",
    description:
      "Orchestrate end-to-end data workflows with intelligent routing, transformation, and quality assurance.",
    icon: Database,
    color: "from-orange-500 to-amber-500",
    features: ["ETL Automation", "Data Validation", "Schema Evolution"],
  },
  {
    name: "Edge Computing & IoT",
    description: "Deploy lightweight agents to edge devices for low-latency processing and local intelligence.",
    icon: Cpu,
    color: "from-pink-500 to-rose-500",
    features: ["IoT Integration", "Local Inference", "Hybrid Cloud"],
  },
  {
    name: "Event-Driven Automation",
    description: "React to events in real-time with intelligent triggers, conditional logic, and automated responses.",
    icon: Zap,
    color: "from-yellow-500 to-orange-500",
    features: ["Stream Processing", "Complex Events", "Webhooks"],
  },
]

export function UseCasesSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])
  const y = useTransform(scrollYProgress, [0, 0.2], [100, 0])

  return (
    <section id="use-cases" ref={containerRef} className="relative py-24 md:py-32 overflow-hidden">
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
            <Cpu className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400">Modular Applications</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">Use Cases</h2>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            AEON powers specialized modules for diverse industries and applications
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {useCases.map((useCase, i) => (
            <motion.div
              key={useCase.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="group relative p-6 rounded-2xl bg-neutral-900/50 border border-white/5 hover:border-white/10 transition-all"
            >
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${useCase.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <useCase.icon className="w-7 h-7 text-white" />
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">{useCase.name}</h3>
              <p className="text-neutral-400 text-sm mb-4">{useCase.description}</p>

              {/* Feature tags */}
              <div className="flex flex-wrap gap-2">
                {useCase.features.map((feature) => (
                  <span
                    key={feature}
                    className="px-2 py-1 text-xs text-neutral-400 bg-white/5 rounded-full border border-white/10"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

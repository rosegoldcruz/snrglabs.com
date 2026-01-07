"use client"

import { motion } from "framer-motion"
import { Hexagon, Cloud, Cpu, Network, Shield, Layers } from "lucide-react"

const architectureLayers = [
  {
    title: "Application Layer",
    items: ["Trading Systems", "Analytics Dashboards", "Agent Interfaces", "Custom Apps"],
    icon: Layers,
    color: "from-purple-500 to-indigo-500",
  },
  {
    title: "AEON Core",
    items: ["Agent Orchestration", "Workflow Engine", "Event Bus", "State Management"],
    icon: Hexagon,
    color: "from-cyan-500 to-blue-500",
    highlighted: true,
  },
  {
    title: "Infrastructure",
    items: ["Container Runtime", "Auto-Scaling", "Load Balancing", "Service Mesh"],
    icon: Cloud,
    color: "from-green-500 to-emerald-500",
  },
]

export function ArchitectureSection() {
  return (
    <section id="architecture" className="relative py-24 md:py-32 overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-6"
          >
            <Network className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-cyan-400">System Design</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">Architecture</h2>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Cloud-native, scalable, and designed for production workloads
          </p>
        </motion.div>

        {/* Architecture Diagram */}
        <div className="max-w-4xl mx-auto">
          <div className="space-y-6">
            {architectureLayers.map((layer, i) => (
              <motion.div
                key={layer.title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className={`relative p-6 rounded-2xl border ${
                  layer.highlighted
                    ? "bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border-purple-500/30"
                    : "bg-neutral-900/50 border-white/5"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${layer.color} flex items-center justify-center shrink-0`}
                  >
                    <layer.icon className="w-6 h-6 text-white" />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-3">{layer.title}</h3>
                    <div className="flex flex-wrap gap-2">
                      {layer.items.map((item) => (
                        <span
                          key={item}
                          className={`px-3 py-1.5 text-sm rounded-full ${
                            layer.highlighted
                              ? "bg-white/10 text-white border border-white/20"
                              : "bg-white/5 text-neutral-400 border border-white/10"
                          }`}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Connector line */}
                {i < architectureLayers.length - 1 && (
                  <div className="absolute left-10 -bottom-6 w-px h-6 bg-gradient-to-b from-white/20 to-transparent" />
                )}
              </motion.div>
            ))}
          </div>

          {/* Key attributes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { label: "Cloud-Native", icon: Cloud },
              { label: "Scalable", icon: Layers },
              { label: "Secure", icon: Shield },
              { label: "Digital-Only", icon: Cpu },
            ].map((attr) => (
              <div
                key={attr.label}
                className="flex items-center gap-2 p-4 rounded-xl bg-neutral-900/50 border border-white/5"
              >
                <attr.icon className="w-5 h-5 text-neutral-400" />
                <span className="text-sm text-neutral-300">{attr.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

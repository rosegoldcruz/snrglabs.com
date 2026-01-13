"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, Bot, Workflow, Database, BarChart3, Code, Shield, Layers, Hexagon, Cloud, CheckCircle, Clock, Wrench } from "lucide-react"
import { ArrowRight, Bot, Workflow, Database, BarChart3, Code, Shield, Layers, Hexagon, Cloud, CheckCircle, Clock, Wrench } from "lucide-react"
import { GlassNav } from "@/components/landing/glass-nav"
import { Footer } from "@/components/landing/footer"

export default function AeonProductPage() {
  return (
    <main className="relative min-h-screen bg-black text-white overflow-x-hidden">
      <GlassNav />

      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex flex-col items-center justify-center px-4 pt-32 pb-20">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-black to-black" />
        
        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-sm text-neutral-400">Private Beta (MVP)</span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            <span className="block bg-gradient-to-r from-cyan-400 via-cyan-300 to-white bg-clip-text text-transparent">
              AEON
            </span>
            <span className="block text-2xl md:text-3xl text-neutral-400 font-normal mt-4">
              AI Orchestration Platform
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-neutral-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Orchestrate AI agents, workflows, and data pipelines at scale
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/studio">
              <motion.button
                className="group px-8 py-4 text-base font-semibold text-black bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Launch AEON
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
            <Link href="/#request-access">
              <motion.button
                className="px-8 py-4 text-base font-medium text-white bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Request Beta Access
              </motion.button>
            </Link>
          </div>
          <p className="text-sm text-neutral-500 mt-4">Access the AEON beta environment</p>
        </div>
      </section>

      {/* Product Definition */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-8 md:p-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">What is AEON?</h2>
            <p className="text-lg text-neutral-300 leading-relaxed mb-6">
              AEON (Advanced Efficient Optimized Network) is a cloud-native AI orchestration platform that enables 
              developers and enterprises to design, deploy, and operate intelligent systems in production. The platform 
              provides agent orchestration, event-driven workflow automation, data pipeline management, and real-time 
              analytics execution.
            </p>
            <p className="text-lg text-neutral-300 leading-relaxed">
              Built by SNRG Labs, AEON is a SaaS product currently in Private Beta (MVP stage).
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">How It Works</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                number: "01",
                title: "Design",
                description: "Use visual workflow builders or code-first APIs to define agent behaviors, data pipelines, and event-driven automation logic.",
                icon: Code
              },
              {
                number: "02",
                title: "Deploy",
                description: "Launch agents and workflows on AEON's cloud-native infrastructure with automatic scaling and container orchestration.",
                icon: Cloud
              },
              {
                number: "03",
                title: "Orchestrate",
                description: "The AEON Core coordinates multiple agents, manages state, processes events, and routes data between components.",
                icon: Hexagon
              },
              {
                number: "04",
                title: "Monitor",
                description: "Track agent performance, workflow execution, and system metrics through real-time dashboards and analytics.",
                icon: BarChart3
              }
            ].map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl p-6"
              >
                <div className="text-cyan-400 text-sm font-mono mb-4">{step.number}</div>
                <step.icon className="w-8 h-8 text-cyan-400 mb-4" />
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-neutral-400 text-sm leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">Core Capabilities</h2>
          
          <div className="space-y-8">
            {[
              {
                title: "Agent Orchestration",
                subtitle: "VULPINE Module",
                description: "Design and coordinate multiple AI agents that communicate, collaborate, and execute complex tasks autonomously. Agents can be general-purpose or specialized for specific workloads.",
                icon: Bot,
                features: [
                  "Multi-agent systems with inter-agent communication",
                  "Task planning and execution coordination",
                  "Agent state management and persistence",
                  "Automatic retry logic and error handling"
                ]
              },
              {
                title: "Event-Driven Workflows",
                description: "Build sophisticated multi-step workflows triggered by events, schedules, or API calls. Visual workflow builder and code-first options available.",
                icon: Workflow,
                features: [
                  "Drag-and-drop workflow designer",
                  "Conditional logic and branching",
                  "Webhook integrations",
                  "Stream processing and complex event patterns"
                ]
              },
              {
                title: "Data Pipeline Orchestration",
                description: "Orchestrate end-to-end data workflows with intelligent routing, transformation, and quality assurance.",
                icon: Database,
                features: [
                  "ETL automation",
                  "Data validation and schema evolution",
                  "Real-time and batch processing",
                  "Integration with external data sources"
                ]
              },
              {
                title: "Analytics & Observability",
                subtitle: "ATOM Module",
                description: "Monitor system performance, track agent execution, and analyze workflow outcomes in real-time.",
                icon: BarChart3,
                features: [
                  "Live dashboards for agents and workflows",
                  "Token usage tracking",
                  "Success rate and performance metrics",
                  "Custom analytics queries"
                ]
              },
              {
                title: "Cloud-Native Infrastructure",
                description: "Deploy on scalable, production-grade infrastructure with automatic resource management.",
                icon: Cloud,
                features: [
                  "Container-based runtime",
                  "Auto-scaling based on load",
                  "Load balancing and service mesh",
                  "Multi-region deployment support (roadmap)"
                ]
              },
              {
                title: "Developer-First Design",
                description: "Code-first APIs, SDKs, and integration points for programmatic control.",
                icon: Code,
                features: [
                  "REST API for all platform operations",
                  "WebSocket support for real-time updates",
                  "Extensive documentation (roadmap)",
                  "CLI tools (roadmap)"
                ]
              }
            ].map((capability, i) => (
              <motion.div
                key={capability.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl p-8"
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center shrink-0">
                    <capability.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold mb-1">{capability.title}</h3>
                    {capability.subtitle && (
                      <p className="text-sm text-cyan-400">{capability.subtitle}</p>
                    )}
                  </div>
                </div>
                <p className="text-neutral-300 mb-6 leading-relaxed">{capability.description}</p>
                <ul className="grid md:grid-cols-2 gap-3">
                  {capability.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-neutral-400">
                      <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-6">Architecture</h2>
          <p className="text-center text-neutral-400 text-lg mb-16 max-w-2xl mx-auto">
            AEON uses a three-layer cloud-native architecture designed for scalability, reliability, and developer productivity.
          </p>
          
          <div className="space-y-6">
            {[
              {
                title: "Application Layer",
                description: "User-facing applications and domain-specific logic",
                items: ["Trading Systems", "Analytics Dashboards", "Agent Interfaces", "Custom Apps"],
                icon: Layers,
                color: "from-purple-500 to-indigo-500"
              },
              {
                title: "AEON Core",
                description: "Platform orchestration layer",
                items: ["Agent Orchestration (VULPINE)", "Workflow Engine", "Event Bus", "State Management", "Analytics (ATOM)"],
                icon: Hexagon,
                color: "from-cyan-500 to-blue-500",
                highlighted: true
              },
              {
                title: "Infrastructure Layer",
                description: "Cloud-native deployment substrate",
                items: ["Container Runtime", "Auto-Scaling", "Load Balancing", "Service Mesh"],
                icon: Cloud,
                color: "from-green-500 to-emerald-500"
              }
            ].map((layer, i) => (
              <motion.div
                key={layer.title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className={`relative p-6 rounded-2xl border ${
                  layer.highlighted
                    ? "bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border-purple-500/30"
                    : "bg-neutral-900/50 border-white/5"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${layer.color} flex items-center justify-center shrink-0`}>
                    <layer.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-1">{layer.title}</h3>
                    <p className="text-sm text-neutral-400 mb-4">{layer.description}</p>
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
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Example Workloads */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-6">Example Workloads</h2>
          <p className="text-center text-neutral-400 text-lg mb-16 max-w-3xl mx-auto">
            AEON is not verticalized and can support diverse use cases. Below are example workloads the platform architecture enables.
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              "Algorithmic trading systems with real-time market analysis",
              "Market analytics and data processing pipelines",
              "Autonomous agent applications across domains",
              "ETL and data pipeline automation",
              "Edge computing and IoT orchestration",
              "Event-driven automation and webhooks"
            ].map((workload, i) => (
              <motion.div
                key={workload}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-xl p-6"
              >
                <p className="text-neutral-300">{workload}</p>
                <p className="text-xs text-neutral-500 mt-3 italic">Example workload supported by the platform architecture</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Current Stage & Roadmap */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">Current Stage & Roadmap</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-green-400" />
                <h3 className="text-xl font-semibold">Live in Private Beta</h3>
              </div>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li>• Agent orchestration framework</li>
                <li>• Visual workflow builder</li>
                <li>• Dashboard UI for monitoring agents</li>
                <li>• Basic analytics (status, token usage, success rates)</li>
                <li>• Event bus architecture</li>
                <li>• Container-based deployment</li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <Wrench className="w-6 h-6 text-yellow-400" />
                <h3 className="text-xl font-semibold">In Development (Q1 2026)</h3>
              </div>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li>• API documentation and developer portal</li>
                <li>• CLI tools for deployment</li>
                <li>• Advanced workflow templates</li>
                <li>• Enhanced agent communication protocols</li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border border-purple-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <Clock className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-semibold">Roadmap (H1-H2 2026)</h3>
              </div>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li>• Multi-region deployment</li>
                <li>• Advanced ATOM analytics</li>
                <li>• White-label mode for enterprises</li>
                <li>• Expanded integration marketplace</li>
                <li>• Performance optimization</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-8 md:p-12">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shrink-0">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">Security & Infrastructure</h2>
                <p className="text-neutral-400">AEON is in Private Beta. Production-grade security certifications are in progress.</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <div>
                <h3 className="text-lg font-semibold mb-3 text-cyan-400">Data Security</h3>
                <ul className="space-y-2 text-sm text-neutral-300">
                  <li>• Encrypted communication (TLS 1.3)</li>
                  <li>• Role-based access control (RBAC)</li>
                  <li>• Secure API key management</li>
                  <li>• Audit logging (roadmap)</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-3 text-cyan-400">Infrastructure</h3>
                <ul className="space-y-2 text-sm text-neutral-300">
                  <li>• Cloud-native architecture</li>
                  <li>• Automatic backups (roadmap)</li>
                  <li>• 99.5% uptime target (pilot SLA)</li>
                  <li>• SOC 2 Type 1 (planned Q2 2026)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Build with AEON?</h2>
          <p className="text-xl text-neutral-400 mb-10">
            Join the private beta and start orchestrating intelligent systems today
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/studio">
              <motion.button
                className="group px-8 py-4 text-base font-semibold text-black bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Launch AEON
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
            <Link href="/#request-access">
              <motion.button
                className="px-8 py-4 text-base font-medium text-white bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Request Beta Access
              </motion.button>
            </Link>
          </div>
          <p className="text-sm text-neutral-500 mt-4">Access the AEON beta environment</p>
        </div>
      </section>

      <Footer />
    </main>
  )
}

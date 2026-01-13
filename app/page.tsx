"use client"

import { motion } from "framer-motion"
import { GlassNav } from "@/components/landing/glass-nav"
import { BentoGrid } from "@/components/landing/bento-grid"
import { UseCasesSection } from "@/components/landing/use-cases-section"
import { ArchitectureSection } from "@/components/landing/architecture-section"
import { StarfieldCTA } from "@/components/landing/starfield-cta"
import { Footer } from "@/components/landing/footer"
import { ParallaxBackground } from "@/components/landing/parallax-background"
import { Globe } from "@/registry/magicui/globe"
import { ArrowRight, ExternalLink } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-black text-white overflow-x-hidden">
      <ParallaxBackground />
      <GlassNav />

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-20 pb-32 md:pt-0 md:pb-0">
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute inset-0 opacity-70">
            <Globe
              className="pointer-events-none absolute left-1/2 top-[56%] h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 md:top-[52%] md:h-[860px] md:w-[860px]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/30 to-black" />
        </div>

        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-sm text-neutral-400">MVP / Private Beta</span>
          </motion.div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="block bg-gradient-to-r from-cyan-400 via-cyan-300 to-white bg-clip-text text-transparent"
            >
              AEON
            </motion.span>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="block text-lg md:text-xl text-neutral-500 font-normal mt-2"
            >
              Advanced Efficient Optimized Network
            </motion.span>
            <span className="block text-2xl md:text-3xl lg:text-4xl text-neutral-400 font-normal mt-4">
              AI Orchestration Platform
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex items-center justify-center gap-2 mb-6"
          >
            <span className="text-neutral-500">Built by</span>
            <span className="font-semibold bg-gradient-to-r from-cyan-400 to-orange-400 bg-clip-text text-transparent">
              SNRG Labs
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-lg md:text-xl text-neutral-400 max-w-3xl mx-auto mb-10 leading-relaxed"
          >
            A cloud-native platform for designing, deploying, and operating intelligent systems. AEON enables developers
            and enterprises to orchestrate AI agents, automate complex workflows, and build production-grade autonomous
            applications.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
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
            <Link href="#request-access">
              <motion.button
                className="px-8 py-4 text-base font-medium text-white bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Request Access
                <ExternalLink className="w-4 h-4" />
              </motion.button>
            </Link>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.2 }}
            className="text-sm text-neutral-500 mt-4"
          >
            Access the AEON beta environment
          </motion.p>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2"
        >
          <span className="text-xs text-neutral-500">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
            className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1"
          >
            <motion.div
              animate={{ height: ["20%", "40%", "20%"] }}
              transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
              className="w-1 bg-white/40 rounded-full"
            />
          </motion.div>
        </motion.div>
      </section>

      <section className="relative py-16 md:py-24 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { value: "Cloud-Native", label: "Architecture" },
              { value: "Real-Time", label: "Analytics" },
              { value: "Modular", label: "Design" },
              { value: "Enterprise", label: "Grade Security" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-br from-white to-neutral-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-neutral-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <BentoGrid />
      <UseCasesSection />
      <ArchitectureSection />
      <StarfieldCTA />
      <Footer />
    </main>
  )
}

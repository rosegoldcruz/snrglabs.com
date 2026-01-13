"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { Linkedin, Mail, Code, Cloud, Brain, Database } from "lucide-react"
import { GlassNav } from "@/components/landing/glass-nav"
import { Footer } from "@/components/landing/footer"

export default function TeamPage() {
  return (
    <main className="relative min-h-screen bg-black text-white overflow-x-hidden">
      <GlassNav />

      {/* Hero Section */}
      <section className="relative min-h-[40vh] flex flex-col items-center justify-center px-4 pt-32 pb-20">
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-900/20 via-black to-black" />
        
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6"
          >
            The Team Building{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              AEON
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-neutral-400"
          >
            Building the future of AI orchestration
          </motion.p>
        </div>
      </section>

      {/* Founder Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-8 md:p-12"
          >
            <div className="grid md:grid-cols-[200px_1fr] gap-8 items-start">
              {/* Headshot Placeholder */}
              <div className="mx-auto md:mx-0">
                <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center">
                  <div className="text-6xl font-bold text-white">DC</div>
                </div>
                <p className="text-xs text-neutral-500 text-center mt-3">
                  Replace with: headshot-daniel-cruz.jpg
                </p>
              </div>

              {/* Bio Content */}
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-2">Daniel Cruz</h2>
                <p className="text-xl text-cyan-400 mb-4">Founder & CTO</p>
                
                <div className="flex gap-3 mb-6">
                  <a
                    href="#"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm"
                  >
                    <Linkedin className="w-4 h-4" />
                    LinkedIn
                  </a>
                  <a
                    href="mailto:daniel@snrglabs.com"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </a>
                </div>

                <div className="space-y-4 text-neutral-300 leading-relaxed">
                  <p>
                    Daniel Cruz is the Founder & CTO of SNRG Labs, where he leads the design and development of AEON, 
                    the company's cloud-native AI orchestration platform. With expertise in distributed systems architecture, 
                    real-time data infrastructure, and applied AI, Daniel built AEON to enable developers and enterprises 
                    to deploy intelligent systems at scale.
                  </p>
                  <p>
                    Prior to founding SNRG Labs, Daniel worked on backend systems, data pipelines, and AI/ML infrastructure, 
                    gaining deep experience in building production-grade distributed systems.
                  </p>
                </div>

                {/* Key Expertise */}
                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-4 text-cyan-400">Key Expertise</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { icon: Cloud, text: "Cloud-native architecture & distributed systems" },
                      { icon: Brain, text: "AI agent orchestration & workflow automation" },
                      { icon: Database, text: "Event-driven architecture & real-time processing" },
                      { icon: Code, text: "Full-stack development (Next.js, React, TypeScript, Node.js)" }
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10"
                      >
                        <item.icon className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                        <span className="text-sm text-neutral-300">{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Philosophy */}
                <div className="mt-8 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                  <p className="text-neutral-300 italic">
                    "AI orchestration shouldn't require a team of infrastructure engineers. AEON makes deploying 
                    intelligent systems as simple as writing code."
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Company Mission */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Company Mission</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl p-8"
            >
              <h3 className="text-2xl font-semibold mb-4 text-cyan-400">What We Build</h3>
              <p className="text-neutral-300 leading-relaxed mb-4">
                SNRG Labs builds proprietary software that makes AI orchestration accessible and production-ready. 
                Our flagship product, AEON, is a SaaS platform that eliminates the operational complexity of 
                deploying autonomous agents, managing workflows, and scaling intelligent systems.
              </p>
              <ul className="space-y-2 text-sm text-neutral-400">
                <li>• Build and own the AEON platform</li>
                <li>• Enable developers to deploy AI agents through a unified SaaS interface</li>
                <li>• Provide cloud-native infrastructure for production-grade AI applications</li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl p-8"
            >
              <h3 className="text-2xl font-semibold mb-4 text-purple-400">What We Don't Do</h3>
              <p className="text-neutral-300 leading-relaxed mb-4">
                SNRG Labs is a product company. Users log into AEON. We are not a consultancy, studio, or 
                development agency.
              </p>
              <ul className="space-y-2 text-sm text-neutral-400">
                <li>• <span className="text-red-400">✗</span> We are not a consultancy</li>
                <li>• <span className="text-red-400">✗</span> We do not build custom solutions for clients</li>
                <li>• <span className="text-red-400">✗</span> We are not an R&D lab-for-hire</li>
                <li>• <span className="text-green-400">✓</span> We build and operate a SaaS platform</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stage & Traction */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 rounded-3xl p-8 md:p-12"
          >
            <h2 className="text-3xl font-bold mb-8 text-center">Stage & Traction</h2>
            <div className="grid md:grid-cols-2 gap-6 text-center">
              <div>
                <div className="text-4xl font-bold text-cyan-400 mb-2">Private Beta</div>
                <p className="text-neutral-400">Current Stage (MVP)</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-purple-400 mb-2">AEON</div>
                <p className="text-neutral-400">AI Orchestration Platform</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-green-400 mb-2">Pilot Users</div>
                <p className="text-neutral-400">Testing agent orchestration</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-orange-400 mb-2">Global</div>
                <p className="text-neutral-400">Cloud-hosted, globally accessible</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold mb-6">Interested in Joining SNRG Labs?</h2>
          <p className="text-xl text-neutral-400 mb-8">
            We're building the future of AI orchestration. If you're passionate about distributed systems, 
            AI infrastructure, and developer tools, we'd love to hear from you.
          </p>
          <a
            href="mailto:careers@snrglabs.com"
            className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold text-black bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full hover:scale-105 transition-transform"
          >
            <Mail className="w-5 h-5" />
            careers@snrglabs.com
          </a>
        </div>
      </section>

      <Footer />
    </main>
  )
}

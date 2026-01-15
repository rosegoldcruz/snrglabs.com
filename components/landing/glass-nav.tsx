"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { Menu, X } from "lucide-react"

const navItems = [
  { label: "Products", href: "/products/aeon" },
  { label: "Pricing", href: "/pricing" },
  { label: "Use Cases", href: "/#use-cases" },
  { label: "Architecture", href: "/#architecture" },
  { label: "Team", href: "/team" },
]

export function GlassNav() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
      {/* Desktop Nav - Top Center */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5, type: "spring", damping: 20 }}
        className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 hidden md:flex items-center gap-1 px-2 py-2 min-h-[44px] rounded-full overflow-visible transition-all duration-500 ${
          scrolled
            ? "bg-black/60 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-cyan-500/10"
            : "bg-black/30 backdrop-blur-xl border border-white/5"
        }`}
      >
        <Link href="/" className="inline-flex items-center gap-2 px-3 min-h-[44px] rounded-full">
          <Image src="/images/snrglabs.png" alt="SNRG Labs" width={32} height={32} className="rounded-full" />
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-white text-sm">AEON</span>
            <span className="text-xs text-cyan-400/80 font-medium">by SNRG</span>
          </div>
        </Link>

        <div className="w-px h-6 bg-white/10 mx-2" />

        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="inline-flex items-center justify-center px-4 min-h-[44px] text-sm text-neutral-400 hover:text-white transition-colors rounded-full hover:bg-white/5"
          >
            {item.label}
          </Link>
        ))}

        <div className="w-px h-6 bg-white/10 mx-2" />

        <div className="flex flex-col items-center">
          <Link
            href="/studio"
            className="inline-flex items-center justify-center px-5 min-h-[44px] text-sm font-medium text-black bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full hover:from-cyan-300 hover:to-cyan-400 transition-all"
          >
            Launch AEON
          </Link>
          <span className="text-[10px] text-neutral-500 mt-1">Access the AEON beta environment</span>
        </div>
      </motion.nav>

      {/* Mobile Nav - Bottom Center */}
      <motion.nav
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5, type: "spring", damping: 20 }}
        className="fixed left-1/2 -translate-x-1/2 z-50 md:hidden bottom-[calc(1.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-3 px-3 py-3 min-h-[44px] rounded-full bg-black/60 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-cyan-500/20 overflow-visible">
            <Link href="/" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full">
              <Image src="/images/snrglabs.png" alt="SNRG Labs" width={28} height={28} className="rounded-full" />
            </Link>

            <Link
              href="/studio"
              className="inline-flex items-center justify-center px-5 min-h-[44px] text-sm font-medium text-black bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full"
            >
              Launch AEON
            </Link>

            <motion.button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-white/10 border border-white/10"
              whileTap={{ scale: 0.9 }}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
          <span className="text-[10px] text-neutral-500">Access the AEON beta environment</span>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/90 backdrop-blur-xl md:hidden"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="flex h-full flex-col justify-end px-6 pb-[calc(96px+env(safe-area-inset-bottom))]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col gap-2">
                {navItems.map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-between min-h-[44px] px-6 py-4 text-xl font-medium text-white bg-white/5 rounded-2xl border border-white/10 active:scale-95 transition-transform"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

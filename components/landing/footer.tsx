"use client"

import Link from "next/link"
import Image from "next/image"
import { Github, Twitter, Linkedin } from "lucide-react"

const footerLinks = {
  Product: [
    { label: "Product", href: "/products/aeon" },
    { label: "Pricing", href: "/pricing" },
    { label: "Architecture", href: "/#architecture" },
  ],
  Company: [
    { label: "Team", href: "/team" },
    { label: "Contact", href: "mailto:hello@snrglabs.com" },
  ],
}

export function Footer() {
  return (
    <footer id="about" className="border-t border-white/5 bg-black">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <Image src="/images/snrglabs.png" alt="SNRG Labs" width={48} height={48} className="rounded-xl" />
              <div className="flex flex-col">
                <span className="text-xl font-bold text-white">AEON</span>
                <span className="text-[10px] text-cyan-400 -mt-1">by SNRG Labs</span>
              </div>
            </Link>
            <p className="text-sm text-neutral-500 mb-2">
              Cloud-native AI orchestration platform for designing, deploying, and operating intelligent systems.
            </p>
            <p className="text-xs text-neutral-600 mb-2">
              <span className="text-cyan-500/80 font-medium">SNRG Labs</span> — Cloud-native AI orchestration
            </p>
            <p className="text-xs text-neutral-700 mb-6">SNRG Labs, LLC</p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold text-white mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("mailto:") ? (
                      <a href={link.href} className="text-sm text-neutral-500 hover:text-cyan-400 transition-colors">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-sm text-neutral-500 hover:text-cyan-400 transition-colors">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-neutral-500">{new Date().getFullYear()} SNRG Labs, LLC. All rights reserved.</p>
          <p className="text-sm text-neutral-600">
            <span className="text-cyan-500/60">AEON</span> is a product of{" "}
            <span className="text-orange-400/60">SNRG Labs</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { 
  User, 
  CreditCard,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  Settings,
  Moon,
  Globe,
  Key,
  Mail,
  Zap
} from 'lucide-react'
import { IOSCard, IOSListItem } from '@/components/mobile/ios-card'
import { IOSPageHeader, IOSSectionHeader } from '@/components/mobile/ios-page-header'
import { IOSButton } from '@/components/mobile/ios-button'
import { iosMotion } from '@/lib/ios-design-system'
import { hapticPress } from '@/lib/haptics'
import { cn } from '@/lib/utils'

const accountSections = [
  {
    title: 'Account',
    items: [
      { icon: User, label: 'Profile', subtitle: 'Edit your information', href: '/app/account/profile' },
      { icon: Mail, label: 'Email', subtitle: 'user@example.com', href: '/app/account/email' },
      { icon: Key, label: 'Password', subtitle: 'Last changed 30 days ago', href: '/app/account/password' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: Bell, label: 'Notifications', subtitle: 'Push, email, SMS', href: '/app/settings/notifications' },
      { icon: Moon, label: 'Appearance', subtitle: 'Dark mode', href: '/app/settings/appearance' },
      { icon: Globe, label: 'Language', subtitle: 'English (US)', href: '/app/settings/language' },
    ],
  },
  {
    title: 'Security',
    items: [
      { icon: Shield, label: 'Privacy', subtitle: 'Data & permissions', href: '/app/account/privacy' },
      { icon: Key, label: 'Two-Factor Auth', subtitle: 'Enabled', href: '/app/account/2fa' },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: HelpCircle, label: 'Help Center', subtitle: 'FAQs & guides', href: '/app/support' },
      { icon: Mail, label: 'Contact Us', subtitle: 'Get in touch', href: '/app/support/contact' },
    ],
  },
]

export default function MobileAccountPage() {
  return (
    <div className="min-h-full bg-black">
      <IOSPageHeader
        title="Account"
        subtitle="Manage your profile"
        largeTitle={true}
        rightAction={
          <motion.button
            className="w-[44px] h-[44px] flex items-center justify-center text-cyan-400"
            whileTap={iosMotion.pressScale}
          >
            <Settings className="w-5 h-5" />
          </motion.button>
        }
      />

      <div className="px-4 space-y-5 pb-8">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <IOSCard variant="elevated" className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">DC</span>
              </div>
              <div className="flex-1">
                <h2 className="text-[20px] font-semibold text-white">Demo User</h2>
                <p className="text-[15px] text-white/50">user@example.com</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400">
                    Pro Plan
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white/30" />
            </div>
          </IOSCard>
        </motion.div>

        {/* Credits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <IOSCard variant="default" className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500/30 to-orange-500/30 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <div className="text-[13px] text-white/50">Available Credits</div>
                  <div className="text-[24px] font-bold text-white">1,247</div>
                </div>
              </div>
            </div>
            <IOSButton
              variant="primary"
              size="lg"
              fullWidth
              icon={<CreditCard className="w-5 h-5" />}
            >
              Add Credits
            </IOSButton>
          </IOSCard>
        </motion.div>

        {/* Settings Sections */}
        {accountSections.map((section, sectionIndex) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + sectionIndex * 0.05 }}
          >
            <IOSSectionHeader title={section.title} />
            <IOSCard variant="grouped">
              {section.items.map((item) => {
                const Icon = item.icon
                return (
                  <IOSListItem
                    key={item.label}
                    icon={<Icon className="w-4 h-4" />}
                    accessory={<ChevronRight className="w-4 h-4 text-white/30" />}
                    onClick={() => hapticPress()}
                  >
                    <div>
                      <div className="text-[17px] font-medium text-white">{item.label}</div>
                      <div className="text-[13px] text-white/40">{item.subtitle}</div>
                    </div>
                  </IOSListItem>
                )
              })}
            </IOSCard>
          </motion.div>
        ))}

        {/* Sign Out */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <IOSCard variant="grouped">
            <IOSListItem
              icon={<LogOut className="w-4 h-4" />}
              destructive
              onClick={() => hapticPress()}
            >
              Sign Out
            </IOSListItem>
          </IOSCard>
        </motion.div>

        {/* App Version */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="text-center py-4"
        >
          <p className="text-[13px] text-white/30">AEON v2.0.0</p>
          <p className="text-[11px] text-white/20 mt-1">© 2024 SNRG Labs</p>
        </motion.div>
      </div>
    </div>
  )
}

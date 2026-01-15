"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Megaphone, 
  FileText,
  Mail,
  Share2,
  ChevronRight,
  Sparkles,
  PenLine,
  Target,
  TrendingUp,
  Calendar
} from 'lucide-react'
import { IOSButton } from '@/components/mobile/ios-button'
import { IOSCard, IOSListItem } from '@/components/mobile/ios-card'
import { IOSPageHeader, IOSSectionHeader } from '@/components/mobile/ios-page-header'
import { IOSTextArea, IOSInput } from '@/components/mobile/ios-input'
import { iosMotion } from '@/lib/ios-design-system'
import { hapticPress } from '@/lib/haptics'
import { cn } from '@/lib/utils'

const contentTypes = [
  { id: 'social', name: 'Social Post', icon: Share2 },
  { id: 'email', name: 'Email', icon: Mail },
  { id: 'blog', name: 'Blog Article', icon: FileText },
  { id: 'ad', name: 'Ad Copy', icon: Target },
]

const recentCampaigns = [
  { id: 1, name: 'Product Launch', type: 'Social', status: 'Active' },
  { id: 2, name: 'Newsletter Q4', type: 'Email', status: 'Draft' },
  { id: 3, name: 'Holiday Sale', type: 'Ad', status: 'Scheduled' },
]

export default function MobileMarketingPage() {
  const [topic, setTopic] = useState('')
  const [selectedType, setSelectedType] = useState('social')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = () => {
    if (!topic.trim()) return
    hapticPress()
    setIsGenerating(true)
    setTimeout(() => setIsGenerating(false), 2000)
  }

  return (
    <div className="min-h-full bg-black">
      <IOSPageHeader
        title="Marketing"
        subtitle="AI content creation"
        largeTitle={true}
        rightAction={
          <motion.button
            className="w-[44px] h-[44px] flex items-center justify-center text-cyan-400"
            whileTap={iosMotion.pressScale}
          >
            <Calendar className="w-5 h-5" />
          </motion.button>
        }
      />

      <div className="px-4 space-y-5 pb-8">
        {/* Topic Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <IOSCard variant="elevated">
            <IOSInput
              placeholder="What's your topic or product?"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mb-4"
            />
            
            <IOSButton
              variant="primary"
              size="lg"
              fullWidth
              loading={isGenerating}
              disabled={!topic.trim()}
              onClick={handleGenerate}
              icon={<Sparkles className="w-5 h-5" />}
            >
              {isGenerating ? 'Creating...' : 'Generate Content'}
            </IOSButton>
          </IOSCard>
        </motion.div>

        {/* Content Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <IOSSectionHeader title="Content Type" />
          <div className="grid grid-cols-2 gap-3">
            {contentTypes.map((type) => {
              const Icon = type.icon
              return (
                <motion.button
                  key={type.id}
                  onClick={() => {
                    hapticPress()
                    setSelectedType(type.id)
                  }}
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-xl',
                    'border transition-all duration-200',
                    selectedType === type.id
                      ? 'bg-cyan-500/20 border-cyan-500/50'
                      : 'bg-white/5 border-white/10 active:bg-white/10'
                  )}
                  whileTap={iosMotion.pressScale}
                >
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    selectedType === type.id
                      ? 'bg-cyan-500/30'
                      : 'bg-white/10'
                  )}>
                    <Icon className={cn(
                      'w-5 h-5',
                      selectedType === type.id ? 'text-cyan-400' : 'text-white/60'
                    )} />
                  </div>
                  <span className={cn(
                    'text-[15px] font-medium',
                    selectedType === type.id ? 'text-cyan-400' : 'text-white/70'
                  )}>
                    {type.name}
                  </span>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        {/* Output Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <IOSSectionHeader title="Generated Content" />
          <IOSCard variant="default" className="p-4">
            <div className="min-h-[150px] flex items-center justify-center">
              {isGenerating ? (
                <motion.div
                  className="text-cyan-400 text-[15px]"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  Creating your content...
                </motion.div>
              ) : (
                <div className="text-center text-white/30">
                  <div className="w-14 h-14 border-2 border-dashed border-white/20 rounded-2xl mx-auto mb-3 flex items-center justify-center">
                    <PenLine className="w-7 h-7 text-white/20" />
                  </div>
                  <p className="text-[15px]">Your content will appear here</p>
                </div>
              )}
            </div>
          </IOSCard>
        </motion.div>

        {/* Recent Campaigns */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <IOSSectionHeader 
            title="Campaigns" 
            action={
              <motion.button
                className="text-[13px] text-cyan-400 font-medium"
                whileTap={iosMotion.pressScale}
              >
                See All
              </motion.button>
            }
          />
          <IOSCard variant="grouped">
            {recentCampaigns.map((campaign) => (
              <IOSListItem
                key={campaign.id}
                icon={<Megaphone className="w-4 h-4" />}
                accessory={
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      'text-[11px] font-medium px-2 py-0.5 rounded-full',
                      campaign.status === 'Active' 
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : campaign.status === 'Draft'
                          ? 'bg-white/10 text-white/50'
                          : 'bg-amber-500/20 text-amber-400'
                    )}>
                      {campaign.status}
                    </span>
                    <ChevronRight className="w-4 h-4 text-white/30" />
                  </div>
                }
              >
                <div>
                  <div className="text-[15px] font-medium">{campaign.name}</div>
                  <div className="text-[13px] text-white/40">{campaign.type}</div>
                </div>
              </IOSListItem>
            ))}
          </IOSCard>
        </motion.div>

        {/* Analytics Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <IOSSectionHeader title="Performance" />
          <div className="grid grid-cols-2 gap-3">
            <div className="ios-card p-4 text-center">
              <TrendingUp className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">12.4K</div>
              <div className="text-[11px] text-white/50 mt-1">Impressions</div>
            </div>
            <div className="ios-card p-4 text-center">
              <Target className="w-5 h-5 text-cyan-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">3.2%</div>
              <div className="text-[11px] text-white/50 mt-1">Engagement</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

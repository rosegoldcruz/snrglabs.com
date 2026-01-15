"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Image as ImageIcon, 
  Sparkles, 
  Download, 
  Share2, 
  Heart,
  ChevronRight,
  Wand2,
  Palette,
  Layers,
  Grid3X3,
  Plus
} from 'lucide-react'
import { IOSButton } from '@/components/mobile/ios-button'
import { IOSCard, IOSCardHeader, IOSListItem } from '@/components/mobile/ios-card'
import { IOSPageHeader, IOSSectionHeader } from '@/components/mobile/ios-page-header'
import { IOSTextArea } from '@/components/mobile/ios-input'
import { iosMotion } from '@/lib/ios-design-system'
import { hapticPress } from '@/lib/haptics'
import { cn } from '@/lib/utils'

const stylePresets = [
  { id: 'photorealistic', name: 'Photorealistic', color: 'from-blue-500 to-cyan-500' },
  { id: 'cinematic', name: 'Cinematic', color: 'from-amber-500 to-orange-500' },
  { id: 'anime', name: 'Anime', color: 'from-pink-500 to-purple-500' },
  { id: 'abstract', name: 'Abstract', color: 'from-emerald-500 to-teal-500' },
]

const recentImages = [
  { id: 1, prompt: 'Futuristic cityscape at sunset', style: 'Cinematic' },
  { id: 2, prompt: 'Portrait of a cyberpunk character', style: 'Photorealistic' },
  { id: 3, prompt: 'Abstract neural network visualization', style: 'Abstract' },
]

export default function MobileImagePage() {
  const [prompt, setPrompt] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('photorealistic')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = () => {
    if (!prompt.trim()) return
    hapticPress()
    setIsGenerating(true)
    setTimeout(() => setIsGenerating(false), 3000)
  }

  return (
    <div className="min-h-full bg-black">
      <IOSPageHeader
        title="Image"
        subtitle="AI image generation"
        largeTitle={true}
        rightAction={
          <motion.button
            className="w-[44px] h-[44px] flex items-center justify-center text-cyan-400"
            whileTap={iosMotion.pressScale}
          >
            <Grid3X3 className="w-5 h-5" />
          </motion.button>
        }
      />

      <div className="px-4 space-y-5 pb-8">
        {/* Prompt Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <IOSCard variant="elevated">
            <IOSTextArea
              placeholder="Describe your image..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mb-4"
            />
            
            <IOSButton
              variant="primary"
              size="lg"
              fullWidth
              loading={isGenerating}
              disabled={!prompt.trim()}
              onClick={handleGenerate}
              icon={<Wand2 className="w-5 h-5" />}
            >
              {isGenerating ? 'Creating...' : 'Generate Image'}
            </IOSButton>
          </IOSCard>
        </motion.div>

        {/* Style Presets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <IOSSectionHeader title="Style" />
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {stylePresets.map((style) => (
              <motion.button
                key={style.id}
                onClick={() => {
                  hapticPress()
                  setSelectedStyle(style.id)
                }}
                className={cn(
                  'flex-shrink-0 px-4 py-3 rounded-xl min-w-[100px]',
                  'border transition-all duration-200',
                  selectedStyle === style.id
                    ? `bg-gradient-to-r ${style.color} border-transparent`
                    : 'bg-white/5 border-white/10 active:bg-white/10'
                )}
                whileTap={iosMotion.pressScale}
              >
                <span className={cn(
                  'text-[15px] font-medium',
                  selectedStyle === style.id ? 'text-white' : 'text-white/70'
                )}>
                  {style.name}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Generation Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <IOSSectionHeader title="Preview" />
          <IOSCard variant="default" className="p-3">
            <div className="aspect-square bg-white/5 rounded-xl flex items-center justify-center border border-white/10 relative overflow-hidden">
              {isGenerating ? (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
              ) : null}
              <div className="text-center text-white/30 p-6 relative z-10">
                <div className="w-16 h-16 border-2 border-dashed border-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                  <ImageIcon className="w-8 h-8 text-white/20" />
                </div>
                <p className="text-[15px]">
                  {isGenerating ? 'Creating your masterpiece...' : 'Your image will appear here'}
                </p>
              </div>
            </div>
            
            {/* Action buttons */}
            <div className="flex gap-2 mt-3">
              <IOSButton variant="secondary" size="md" className="flex-1" disabled>
                <Download className="w-4 h-4 mr-2" />
                Save
              </IOSButton>
              <IOSButton variant="secondary" size="md" className="flex-1" disabled>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </IOSButton>
              <IOSButton variant="ghost" size="md" disabled>
                <Heart className="w-5 h-5" />
              </IOSButton>
            </div>
          </IOSCard>
        </motion.div>

        {/* Recent Creations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <IOSSectionHeader 
            title="Recent Creations" 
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
            {recentImages.map((img) => (
              <IOSListItem
                key={img.id}
                icon={<ImageIcon className="w-4 h-4" />}
                accessory={<ChevronRight className="w-4 h-4 text-white/30" />}
              >
                <div>
                  <div className="text-[15px] font-medium line-clamp-1">{img.prompt}</div>
                  <div className="text-[13px] text-white/40">{img.style}</div>
                </div>
              </IOSListItem>
            ))}
          </IOSCard>
        </motion.div>

        {/* Quick Templates */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <IOSSectionHeader title="Quick Templates" />
          <div className="grid grid-cols-2 gap-3">
            {['Portrait', 'Landscape', 'Product', 'Abstract'].map((template) => (
              <motion.button
                key={template}
                className="ios-card p-4 text-left active:bg-white/10"
                whileTap={iosMotion.pressScale}
                onClick={() => hapticPress()}
              >
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-xl flex items-center justify-center mb-3">
                  <Palette className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-[15px] font-medium text-white">{template}</div>
                <div className="text-[13px] text-white/40 mt-0.5">Template</div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

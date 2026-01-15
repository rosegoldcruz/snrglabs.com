"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  AudioWaveform, 
  Mic, 
  Play, 
  Pause,
  Square,
  Upload,
  ChevronRight,
  Volume2,
  Music,
  Headphones,
  Clock
} from 'lucide-react'
import { IOSButton } from '@/components/mobile/ios-button'
import { IOSCard, IOSListItem } from '@/components/mobile/ios-card'
import { IOSPageHeader, IOSSectionHeader } from '@/components/mobile/ios-page-header'
import { IOSInput, IOSTextArea } from '@/components/mobile/ios-input'
import { iosMotion } from '@/lib/ios-design-system'
import { hapticPress } from '@/lib/haptics'
import { cn } from '@/lib/utils'

const voiceOptions = [
  { id: 'alloy', name: 'Alloy', description: 'Neutral & balanced' },
  { id: 'echo', name: 'Echo', description: 'Deep & resonant' },
  { id: 'nova', name: 'Nova', description: 'Warm & expressive' },
  { id: 'shimmer', name: 'Shimmer', description: 'Clear & bright' },
]

const recentAudio = [
  { id: 1, name: 'Product Voiceover', duration: '2:34', voice: 'Nova' },
  { id: 2, name: 'Podcast Intro', duration: '0:45', voice: 'Echo' },
  { id: 3, name: 'Tutorial Narration', duration: '5:12', voice: 'Alloy' },
]

export default function MobileAudioPage() {
  const [text, setText] = useState('')
  const [selectedVoice, setSelectedVoice] = useState('nova')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const handleGenerate = () => {
    if (!text.trim()) return
    hapticPress()
    setIsGenerating(true)
    setTimeout(() => setIsGenerating(false), 2500)
  }

  return (
    <div className="min-h-full bg-black">
      <IOSPageHeader
        title="Audio"
        subtitle="Text-to-speech & voice synthesis"
        largeTitle={true}
        rightAction={
          <motion.button
            className="w-[44px] h-[44px] flex items-center justify-center text-cyan-400"
            whileTap={iosMotion.pressScale}
          >
            <Headphones className="w-5 h-5" />
          </motion.button>
        }
      />

      <div className="px-4 space-y-5 pb-8">
        {/* Text Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <IOSCard variant="elevated">
            <IOSTextArea
              placeholder="Enter text to convert to speech..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mb-4 min-h-[100px]"
            />
            
            <div className="flex items-center justify-between text-[13px] text-white/40 mb-4">
              <span>{text.length} characters</span>
              <span>~{Math.ceil(text.length / 150)} seconds</span>
            </div>

            <IOSButton
              variant="primary"
              size="lg"
              fullWidth
              loading={isGenerating}
              disabled={!text.trim()}
              onClick={handleGenerate}
              icon={<AudioWaveform className="w-5 h-5" />}
            >
              {isGenerating ? 'Synthesizing...' : 'Generate Audio'}
            </IOSButton>
          </IOSCard>
        </motion.div>

        {/* Voice Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <IOSSectionHeader title="Voice" />
          <IOSCard variant="grouped">
            {voiceOptions.map((voice) => (
              <IOSListItem
                key={voice.id}
                icon={<Volume2 className="w-4 h-4" />}
                accessory={
                  selectedVoice === voice.id ? (
                    <div className="w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : null
                }
                onClick={() => {
                  hapticPress()
                  setSelectedVoice(voice.id)
                }}
              >
                <div>
                  <div className="text-[17px] font-medium">{voice.name}</div>
                  <div className="text-[13px] text-white/40">{voice.description}</div>
                </div>
              </IOSListItem>
            ))}
          </IOSCard>
        </motion.div>

        {/* Audio Player */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <IOSSectionHeader title="Preview" />
          <IOSCard variant="default" className="p-4">
            {/* Waveform visualization */}
            <div className="h-20 bg-white/5 rounded-xl flex items-center justify-center mb-4 relative overflow-hidden">
              <div className="flex items-center gap-1">
                {Array.from({ length: 30 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-cyan-400/60 rounded-full"
                    animate={{
                      height: isPlaying ? [8, Math.random() * 40 + 10, 8] : 8,
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: isPlaying ? Infinity : 0,
                      delay: i * 0.05,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Playback controls */}
            <div className="flex items-center justify-center gap-4">
              <motion.button
                className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"
                whileTap={iosMotion.pressScale}
                disabled
              >
                <Square className="w-5 h-5 text-white/40" />
              </motion.button>
              
              <motion.button
                className="w-16 h-16 rounded-full bg-cyan-500 flex items-center justify-center shadow-lg shadow-cyan-500/30"
                whileTap={iosMotion.pressScale}
                onClick={() => {
                  hapticPress()
                  setIsPlaying(!isPlaying)
                }}
                disabled={isGenerating}
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7 text-white" />
                ) : (
                  <Play className="w-7 h-7 text-white ml-1" />
                )}
              </motion.button>
              
              <motion.button
                className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"
                whileTap={iosMotion.pressScale}
                disabled
              >
                <Upload className="w-5 h-5 text-white/40" />
              </motion.button>
            </div>

            {/* Time display */}
            <div className="flex items-center justify-between mt-4 text-[13px] text-white/40">
              <span>0:00</span>
              <span>--:--</span>
            </div>
          </IOSCard>
        </motion.div>

        {/* Recent Audio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <IOSSectionHeader 
            title="Recent" 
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
            {recentAudio.map((audio) => (
              <IOSListItem
                key={audio.id}
                icon={<Music className="w-4 h-4" />}
                accessory={
                  <div className="flex items-center gap-2 text-white/40">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-[13px]">{audio.duration}</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                }
              >
                <div>
                  <div className="text-[15px] font-medium">{audio.name}</div>
                  <div className="text-[13px] text-white/40">{audio.voice}</div>
                </div>
              </IOSListItem>
            ))}
          </IOSCard>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 gap-3"
        >
          <motion.button
            className="ios-card p-4 text-left active:bg-white/10"
            whileTap={iosMotion.pressScale}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-xl flex items-center justify-center mb-3">
              <Mic className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-[15px] font-medium text-white">Voice Clone</div>
            <div className="text-[13px] text-white/40 mt-0.5">Coming soon</div>
          </motion.button>
          
          <motion.button
            className="ios-card p-4 text-left active:bg-white/10"
            whileTap={iosMotion.pressScale}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/30 to-blue-500/30 rounded-xl flex items-center justify-center mb-3">
              <Upload className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-[15px] font-medium text-white">Import Audio</div>
            <div className="text-[13px] text-white/40 mt-0.5">MP3, WAV, M4A</div>
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}

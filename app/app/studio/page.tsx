"use client"

import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  Play, 
  Pause, 
  Plus, 
  ChevronRight,
  Wand2,
  Film,
  Layers,
  Zap,
  Clock,
  CheckCircle,
  Loader2,
  Settings,
  Download
} from 'lucide-react'
import { IOSButton } from '@/components/mobile/ios-button'
import { IOSCard, IOSCardHeader, IOSListItem } from '@/components/mobile/ios-card'
import { IOSPageHeader, IOSSectionHeader } from '@/components/mobile/ios-page-header'
import { IOSSearchBar } from '@/components/mobile/ios-input'
import { iosMotion } from '@/lib/ios-design-system'
import { hapticSuccess, hapticPress } from '@/lib/haptics'
import { cn } from '@/lib/utils'

type SceneStatus = 'empty' | 'ready' | 'in-progress' | 'completed'

interface Scene {
  id: number
  status: SceneStatus
  progress?: number
}

export default function MobileStudioPage() {
  const [scenes, setScenes] = useState<Scene[]>(
    Array.from({ length: 16 }, (_, i) => ({
      id: i + 1,
      status: 'empty' as SceneStatus,
      progress: 0,
    }))
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeProject, setActiveProject] = useState('Untitled Project')

  const handleGenerateScenes = useCallback(async () => {
    setIsGenerating(true)
    hapticPress()

    for (let i = 0; i < 16; i++) {
      setTimeout(() => {
        setScenes((prev) =>
          prev.map((scene) =>
            scene.id === i + 1 ? { ...scene, status: 'in-progress' as SceneStatus, progress: 0 } : scene
          )
        )

        const progressInterval = setInterval(() => {
          setScenes((prev) =>
            prev.map((scene) => {
              if (scene.id === i + 1 && scene.status === 'in-progress') {
                const newProgress = (scene.progress || 0) + 10
                if (newProgress >= 100) {
                  clearInterval(progressInterval)
                  return { ...scene, status: 'completed' as SceneStatus, progress: 100 }
                }
                return { ...scene, progress: newProgress }
              }
              return scene
            })
          )
        }, 200)
      }, i * 400)
    }

    setTimeout(() => {
      setIsGenerating(false)
      hapticSuccess()
    }, 16 * 400 + 2000)
  }, [])

  const completedCount = scenes.filter((s) => s.status === 'completed').length
  const processingCount = scenes.filter((s) => s.status === 'in-progress').length

  const getSceneIcon = (status: SceneStatus) => {
    switch (status) {
      case 'empty':
        return <div className="w-5 h-5 border-2 border-dashed border-white/20 rounded" />
      case 'ready':
        return <Clock className="w-4 h-4 text-yellow-400" />
      case 'in-progress':
        return <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />
    }
  }

  return (
    <div className="min-h-full bg-black">
      {/* Page Header */}
      <IOSPageHeader
        title="Studio"
        subtitle="Neural video synthesis"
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
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <IOSCard variant="elevated">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500/30 to-cyan-500/30 rounded-2xl flex items-center justify-center">
                  <Film className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-[17px] font-semibold text-white">{activeProject}</h3>
                  <p className="text-[13px] text-white/50">16 scenes · Draft</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white/30" />
            </div>

            <div className="flex gap-3">
              <IOSButton
                variant="primary"
                size="lg"
                fullWidth
                loading={isGenerating}
                onClick={handleGenerateScenes}
                icon={<Wand2 className="w-5 h-5" />}
              >
                {isGenerating ? 'Generating...' : 'Generate'}
              </IOSButton>
            </div>
          </IOSCard>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          className="grid grid-cols-3 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="ios-card p-4 text-center">
            <div className="text-2xl font-bold text-emerald-400">{completedCount}</div>
            <div className="text-[11px] text-white/50 mt-1">Completed</div>
          </div>
          <div className="ios-card p-4 text-center">
            <div className="text-2xl font-bold text-cyan-400">{processingCount}</div>
            <div className="text-[11px] text-white/50 mt-1">Processing</div>
          </div>
          <div className="ios-card p-4 text-center">
            <div className="text-2xl font-bold text-white/70">16</div>
            <div className="text-[11px] text-white/50 mt-1">Total</div>
          </div>
        </motion.div>

        {/* Scene Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <IOSSectionHeader title="Scene Grid" />
          <IOSCard variant="default" className="p-3">
            <div className="grid grid-cols-4 gap-2">
              {scenes.map((scene, index) => (
                <motion.div
                  key={scene.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.02 }}
                  whileTap={iosMotion.pressScale}
                  className={cn(
                    'aspect-square rounded-xl flex flex-col items-center justify-center p-2',
                    'transition-all duration-200 cursor-pointer relative overflow-hidden',
                    scene.status === 'completed'
                      ? 'bg-emerald-500/20 border border-emerald-500/30'
                      : scene.status === 'in-progress'
                        ? 'bg-cyan-500/20 border border-cyan-500/30'
                        : 'bg-white/5 border border-white/10 active:bg-white/10'
                  )}
                >
                  {scene.status === 'in-progress' && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent -skew-x-12"
                      animate={{ x: ['-200%', '200%'] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                  <div className="text-[10px] text-white/40 mb-1 font-mono relative z-10">
                    S{scene.id.toString().padStart(2, '0')}
                  </div>
                  <div className="relative z-10">{getSceneIcon(scene.status)}</div>
                  {scene.status === 'in-progress' && (
                    <div className="text-[9px] text-cyan-400 font-mono mt-1 relative z-10">
                      {scene.progress}%
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </IOSCard>
        </motion.div>

        {/* Output Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <IOSSectionHeader title="Final Output" />
          <IOSCard variant="elevated">
            <div className="aspect-video bg-white/5 rounded-xl flex items-center justify-center mb-4 border border-white/10">
              {completedCount >= 8 ? (
                <motion.div
                  className="text-center"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-500/30">
                    <Play className="w-8 h-8 text-white ml-1" />
                  </div>
                  <p className="text-sm text-emerald-400 font-medium">Ready to Play</p>
                </motion.div>
              ) : (
                <div className="text-center text-white/30 px-4">
                  <div className="w-14 h-14 border-2 border-dashed border-white/20 rounded-2xl mx-auto mb-3 flex items-center justify-center">
                    <Film className="w-7 h-7 text-white/20" />
                  </div>
                  <p className="text-sm">Complete 8+ scenes to assemble</p>
                </div>
              )}
            </div>

            <IOSButton
              variant={completedCount >= 8 ? 'success' : 'secondary'}
              size="lg"
              fullWidth
              disabled={completedCount < 8}
              icon={<Layers className="w-5 h-5" />}
            >
              Assemble Video
            </IOSButton>
          </IOSCard>
        </motion.div>

        {/* Recent Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <IOSSectionHeader 
            title="Recent Projects" 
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
            {['Product Demo', 'Brand Story', 'Tutorial Series'].map((project, i) => (
              <IOSListItem
                key={project}
                icon={<Film className="w-4 h-4" />}
                accessory={<ChevronRight className="w-4 h-4 text-white/30" />}
              >
                <div>
                  <div className="text-[15px] font-medium">{project}</div>
                  <div className="text-[13px] text-white/40">
                    {i === 0 ? '16 scenes · Complete' : i === 1 ? '12 scenes · Draft' : '8 scenes · Processing'}
                  </div>
                </div>
              </IOSListItem>
            ))}
          </IOSCard>
        </motion.div>

        {/* Status Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="ios-card p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/30 to-purple-500/30 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-white">Engine Ready</h3>
              <p className="text-[13px] text-white/40">Neural processing online</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-[13px] text-emerald-400">Online</span>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

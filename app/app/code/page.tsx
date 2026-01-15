"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Code2, 
  Play, 
  Copy,
  Check,
  ChevronRight,
  Terminal,
  FileCode,
  Braces,
  Sparkles,
  GitBranch
} from 'lucide-react'
import { IOSButton } from '@/components/mobile/ios-button'
import { IOSCard, IOSListItem } from '@/components/mobile/ios-card'
import { IOSPageHeader, IOSSectionHeader } from '@/components/mobile/ios-page-header'
import { IOSTextArea } from '@/components/mobile/ios-input'
import { iosMotion } from '@/lib/ios-design-system'
import { hapticPress, hapticSuccess } from '@/lib/haptics'
import { cn } from '@/lib/utils'

const languages = [
  { id: 'typescript', name: 'TypeScript', icon: '📘' },
  { id: 'python', name: 'Python', icon: '🐍' },
  { id: 'react', name: 'React', icon: '⚛️' },
  { id: 'swift', name: 'Swift', icon: '🍎' },
]

const recentSnippets = [
  { id: 1, name: 'API Authentication', lang: 'TypeScript', lines: 45 },
  { id: 2, name: 'Data Processing', lang: 'Python', lines: 128 },
  { id: 3, name: 'UI Component', lang: 'React', lines: 67 },
]

export default function MobileCodePage() {
  const [prompt, setPrompt] = useState('')
  const [selectedLang, setSelectedLang] = useState('typescript')
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleGenerate = () => {
    if (!prompt.trim()) return
    hapticPress()
    setIsGenerating(true)
    setTimeout(() => {
      setIsGenerating(false)
      hapticSuccess()
    }, 2000)
  }

  const handleCopy = () => {
    hapticSuccess()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-full bg-black">
      <IOSPageHeader
        title="Code"
        subtitle="AI code generation"
        largeTitle={true}
        rightAction={
          <motion.button
            className="w-[44px] h-[44px] flex items-center justify-center text-cyan-400"
            whileTap={iosMotion.pressScale}
          >
            <Terminal className="w-5 h-5" />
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
              placeholder="Describe what you want to build..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mb-4 min-h-[80px] font-mono text-[15px]"
            />
            
            <IOSButton
              variant="primary"
              size="lg"
              fullWidth
              loading={isGenerating}
              disabled={!prompt.trim()}
              onClick={handleGenerate}
              icon={<Sparkles className="w-5 h-5" />}
            >
              {isGenerating ? 'Generating...' : 'Generate Code'}
            </IOSButton>
          </IOSCard>
        </motion.div>

        {/* Language Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <IOSSectionHeader title="Language" />
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {languages.map((lang) => (
              <motion.button
                key={lang.id}
                onClick={() => {
                  hapticPress()
                  setSelectedLang(lang.id)
                }}
                className={cn(
                  'flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-xl',
                  'border transition-all duration-200',
                  selectedLang === lang.id
                    ? 'bg-cyan-500/20 border-cyan-500/50'
                    : 'bg-white/5 border-white/10 active:bg-white/10'
                )}
                whileTap={iosMotion.pressScale}
              >
                <span className="text-lg">{lang.icon}</span>
                <span className={cn(
                  'text-[15px] font-medium',
                  selectedLang === lang.id ? 'text-cyan-400' : 'text-white/70'
                )}>
                  {lang.name}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Code Output */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <IOSSectionHeader 
            title="Output" 
            action={
              <motion.button
                className="flex items-center gap-1.5 text-[13px] text-cyan-400 font-medium"
                whileTap={iosMotion.pressScale}
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </motion.button>
            }
          />
          <IOSCard variant="default" className="p-0 overflow-hidden">
            {/* Code editor header */}
            <div className="flex items-center gap-2 px-4 py-3 bg-white/5 border-b border-white/5">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <span className="text-[13px] text-white/40 ml-2">output.ts</span>
            </div>
            
            {/* Code content */}
            <div className="p-4 min-h-[200px] font-mono text-[13px] leading-relaxed">
              {isGenerating ? (
                <div className="flex items-center gap-2 text-cyan-400">
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    Generating code...
                  </motion.div>
                </div>
              ) : (
                <div className="text-white/30 text-center py-8">
                  <div className="w-14 h-14 border-2 border-dashed border-white/20 rounded-2xl mx-auto mb-3 flex items-center justify-center">
                    <Code2 className="w-7 h-7 text-white/20" />
                  </div>
                  <p>Generated code will appear here</p>
                </div>
              )}
            </div>
          </IOSCard>
        </motion.div>

        {/* Recent Snippets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <IOSSectionHeader 
            title="Recent Snippets" 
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
            {recentSnippets.map((snippet) => (
              <IOSListItem
                key={snippet.id}
                icon={<FileCode className="w-4 h-4" />}
                accessory={<ChevronRight className="w-4 h-4 text-white/30" />}
              >
                <div>
                  <div className="text-[15px] font-medium">{snippet.name}</div>
                  <div className="text-[13px] text-white/40">
                    {snippet.lang} · {snippet.lines} lines
                  </div>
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
              <Braces className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-[15px] font-medium text-white">Refactor</div>
            <div className="text-[13px] text-white/40 mt-0.5">Improve code</div>
          </motion.button>
          
          <motion.button
            className="ios-card p-4 text-left active:bg-white/10"
            whileTap={iosMotion.pressScale}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/30 to-blue-500/30 rounded-xl flex items-center justify-center mb-3">
              <GitBranch className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-[15px] font-medium text-white">Debug</div>
            <div className="text-[13px] text-white/40 mt-0.5">Find issues</div>
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}

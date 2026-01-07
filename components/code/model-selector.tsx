"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Sparkles, Zap, Brain, Cpu } from "lucide-react"
import { useCodeStore } from "@/lib/code-store"

const models = [
  {
    id: "anthropic/claude-sonnet-4-20250514",
    name: "Claude Sonnet 4",
    provider: "Anthropic",
    icon: Brain,
    description: "Best for complex reasoning",
    speed: "Fast",
    quality: "Excellent",
  },
  {
    id: "openai/gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    icon: Sparkles,
    description: "Multimodal capabilities",
    speed: "Fast",
    quality: "Excellent",
  },
  {
    id: "openai/gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "OpenAI",
    icon: Zap,
    description: "Fast and efficient",
    speed: "Very Fast",
    quality: "Great",
  },
  {
    id: "anthropic/claude-3-5-haiku-20241022",
    name: "Claude 3.5 Haiku",
    provider: "Anthropic",
    icon: Cpu,
    description: "Quick responses",
    speed: "Very Fast",
    quality: "Good",
  },
]

export function ModelSelector() {
  const [isOpen, setIsOpen] = useState(false)
  const { selectedModel, setSelectedModel } = useCodeStore()

  const currentModel = models.find((m) => m.id === selectedModel) || models[0]
  const Icon = currentModel.icon

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
      >
        <Icon className="w-4 h-4 text-cyan-400" />
        <span className="text-sm text-white">{currentModel.name}</span>
        <ChevronDown className={`w-4 h-4 text-white/60 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-full left-0 mt-2 w-72 bg-black/90 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden z-50 shadow-2xl"
            >
              <div className="p-2">
                {models.map((model) => {
                  const ModelIcon = model.icon
                  const isSelected = model.id === selectedModel
                  return (
                    <button
                      key={model.id}
                      onClick={() => {
                        setSelectedModel(model.id)
                        setIsOpen(false)
                      }}
                      className={`w-full flex items-start gap-3 p-3 rounded-lg transition-colors ${
                        isSelected ? "bg-cyan-500/20" : "hover:bg-white/5"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isSelected ? "bg-cyan-500/30" : "bg-white/5"
                        }`}
                      >
                        <ModelIcon className={`w-5 h-5 ${isSelected ? "text-cyan-400" : "text-white/60"}`} />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-medium ${isSelected ? "text-cyan-400" : "text-white"}`}>
                            {model.name}
                          </span>
                          <span className="text-xs text-white/40">{model.provider}</span>
                        </div>
                        <p className="text-xs text-white/50 mt-0.5">{model.description}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-white/40">Speed: {model.speed}</span>
                          <span className="text-xs text-white/40">Quality: {model.quality}</span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

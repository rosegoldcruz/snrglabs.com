"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import MainLayout from "@/components/layout/main-layout"
import { Button } from "@/components/ui/button"
import { Play, Download, Loader2, CheckCircle, Clock, Sparkles, Wand2, Film, Layers, Zap } from "lucide-react"
import { toast } from "sonner"

type SceneStatus = "empty" | "ready" | "in-progress" | "completed"

interface Scene {
  id: number
  status: SceneStatus
  progress?: number
}

export default function StudioPage() {
  const [scenes, setScenes] = useState<Scene[]>(
    Array.from({ length: 16 }, (_, i) => ({
      id: i + 1,
      status: "empty" as SceneStatus,
      progress: 0,
    })),
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [isAssembling, setIsAssembling] = useState(false)
  const [finalVideo, setFinalVideo] = useState<string | null>(null)

  const handleGenerateScenes = async () => {
    setIsGenerating(true)
    toast.info("Initiating neural scene generation...")

    for (let i = 0; i < 16; i++) {
      setTimeout(() => {
        setScenes((prev) =>
          prev.map((scene) =>
            scene.id === i + 1 ? { ...scene, status: "in-progress" as SceneStatus, progress: 0 } : scene,
          ),
        )

        const progressInterval = setInterval(() => {
          setScenes((prev) =>
            prev.map((scene) => {
              if (scene.id === i + 1 && scene.status === "in-progress") {
                const newProgress = (scene.progress || 0) + 10
                if (newProgress >= 100) {
                  clearInterval(progressInterval)
                  return { ...scene, status: "completed" as SceneStatus, progress: 100 }
                }
                return { ...scene, progress: newProgress }
              }
              return scene
            }),
          )
        }, 200)
      }, i * 500)
    }

    setTimeout(
      () => {
        setIsGenerating(false)
        toast.success("All scenes synthesized successfully!")
      },
      16 * 500 + 2000,
    )
  }

  const handleFinalAssemble = async () => {
    const completedScenes = scenes.filter((s) => s.status === "completed").length
    if (completedScenes < 8) {
      toast.error("Need at least 8 completed scenes to assemble")
      return
    }

    setIsAssembling(true)
    toast.info("Assembling final masterpiece...")

    setTimeout(() => {
      setFinalVideo("/placeholder-video.mp4")
      setIsAssembling(false)
      toast.success("Your creation is ready!")
    }, 3000)
  }

  const getSceneIcon = (status: SceneStatus) => {
    switch (status) {
      case "empty":
        return <div className="w-6 h-6 md:w-8 md:h-8 border-2 border-dashed border-white/20 rounded-lg" />
      case "ready":
        return <Clock className="w-5 h-5 md:w-6 md:h-6 text-yellow-400" />
      case "in-progress":
        return <Loader2 className="w-5 h-5 md:w-6 md:h-6 text-cyan-400 animate-spin" />
      case "completed":
        return <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-emerald-400" />
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="relative w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                <Film className="w-6 h-6 text-white" />
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-cyan-500 blur-xl opacity-50"
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent">
                  Video Studio
                </h1>
                <p className="text-white/40 text-sm">Neural video synthesis engine</p>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <motion.div className="flex-1 md:flex-none" whileTap={{ scale: 0.97 }}>
              <Button
                onClick={handleGenerateScenes}
                disabled={isGenerating}
                className="w-full md:w-auto h-12 md:h-11 text-base md:text-sm bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 hover:from-purple-500 hover:via-pink-500 hover:to-cyan-500 border-0 shadow-lg shadow-purple-500/25"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Synthesizing...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 mr-2" />
                    Generate
                  </>
                )}
              </Button>
            </motion.div>
            <motion.div className="flex-1 md:flex-none" whileTap={{ scale: 0.97 }}>
              <Button
                onClick={handleFinalAssemble}
                disabled={isAssembling || scenes.filter((s) => s.status === "completed").length < 8}
                className="w-full md:w-auto h-12 md:h-11 text-base md:text-sm bg-gradient-to-r from-yellow-600 via-orange-600 to-pink-600 hover:from-yellow-500 hover:via-orange-500 hover:to-pink-500 border-0"
              >
                {isAssembling ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Assembling...
                  </>
                ) : (
                  <>
                    <Layers className="w-4 h-4 mr-2" />
                    Assemble
                  </>
                )}
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Scene Grid Card */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden">
              {/* Card glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-cyan-500/5 pointer-events-none" />

              <div className="p-5 md:p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">Scene Grid</h2>
                    <p className="text-xs text-white/40">16 neural frames</p>
                  </div>
                </div>
              </div>

              <div className="p-4 md:p-6">
                <div className="grid grid-cols-4 gap-2 md:gap-3">
                  {scenes.map((scene, index) => (
                    <motion.div
                      key={scene.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.02 }}
                      whileHover={{ scale: 1.05, zIndex: 10 }}
                      whileTap={{ scale: 0.97 }}
                      className={`relative aspect-square rounded-xl flex flex-col items-center justify-center p-2 md:p-4 cursor-pointer transition-all overflow-hidden ${
                        scene.status === "completed"
                          ? "bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 border border-emerald-500/30"
                          : scene.status === "in-progress"
                            ? "bg-gradient-to-br from-cyan-500/20 to-purple-500/10 border border-cyan-500/30"
                            : "bg-white/5 border border-white/10 hover:border-purple-500/50 hover:bg-white/10"
                      }`}
                    >
                      {scene.status === "in-progress" && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent -skew-x-12"
                          animate={{ x: ["-200%", "200%"] }}
                          transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                        />
                      )}
                      <div className="relative text-[10px] md:text-xs text-white/40 mb-1 md:mb-2 font-mono">
                        S{scene.id.toString().padStart(2, "0")}
                      </div>
                      <div className="relative">{getSceneIcon(scene.status)}</div>
                      {scene.status === "in-progress" && (
                        <div className="relative mt-1 text-[10px] md:text-xs text-cyan-400 font-mono">
                          {scene.progress}%
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Final Output Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden h-full">
              {/* Card glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-transparent to-purple-500/5 pointer-events-none" />

              <div className="p-5 md:p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center">
                    <Film className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">Final Output</h2>
                    <p className="text-xs text-white/40">Assembled creation</p>
                  </div>
                </div>
              </div>

              <div className="p-4 md:p-6 space-y-4">
                <motion.div
                  className={`relative aspect-video rounded-2xl flex items-center justify-center overflow-hidden ${
                    finalVideo
                      ? "bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 border border-emerald-500/30"
                      : "bg-white/5 border border-white/10"
                  }`}
                  whileHover={{ scale: 1.02 }}
                >
                  {finalVideo ? (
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
                      <div className="w-16 h-16 border-2 border-dashed border-white/20 rounded-2xl mx-auto mb-3 flex items-center justify-center">
                        <Film className="w-8 h-8 text-white/20" />
                      </div>
                      <p className="text-sm">Your masterpiece awaits</p>
                    </div>
                  )}
                </motion.div>

                {finalVideo && (
                  <motion.div whileTap={{ scale: 0.97 }}>
                    <Button className="w-full h-12 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 border-0 shadow-lg shadow-emerald-500/25">
                      <Download className="w-4 h-4 mr-2" />
                      Download Creation
                    </Button>
                  </motion.div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text">
                      {scenes.filter((s) => s.status === "completed").length}
                    </div>
                    <div className="text-xs text-white/40">Completed</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text">
                      {scenes.filter((s) => s.status === "in-progress").length}
                    </div>
                    <div className="text-xs text-white/40">Processing</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 md:p-6"
        >
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-500/5 via-transparent to-cyan-500/5 pointer-events-none" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Ready to create?</h3>
                <p className="text-xs text-white/40">Your neural engine is warmed up</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm text-emerald-400">Online</span>
            </div>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  )
}

"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  PenTool,
  LayoutGrid,
  Bot,
  Scissors,
  Calendar,
  Send,
  ShieldCheck,
  Activity,
  Pause,
  Play,
  RotateCcw,
  ChevronRight,
  Settings,
} from "lucide-react"
import { IOSCard, IOSListItem } from '@/components/mobile/ios-card'
import { IOSPageHeader, IOSSectionHeader } from '@/components/mobile/ios-page-header'
import { IOSButton } from '@/components/mobile/ios-button'
import { iosMotion } from '@/lib/ios-design-system'
import { useIsMobile } from '@/components/ui/use-mobile'
import { hapticPress } from '@/lib/haptics'
import { cn } from '@/lib/utils'

const agents = [
  {
    name: "ScriptWriterAgent",
    description: "Generates compelling, emotionally intelligent scripts and video concepts",
    status: "Running",
    statusColor: "bg-blue-500/20 text-blue-400",
    icon: PenTool,
    lastActive: "2 minutes ago",
    tasksCompleted: 47,
    currentTask: "Writing script for Product Launch Campaign",
  },
  {
    name: "ScenePlannerAgent",
    description: "Breaks down scripts into visually described scenes for generation",
    status: "Idle",
    statusColor: "bg-gray-500/20 text-gray-400",
    icon: LayoutGrid,
    lastActive: "15 minutes ago",
    tasksCompleted: 23,
    currentTask: null,
  },
  {
    name: "VisualGeneratorAgent",
    description: "Interfaces with AI models to render scenes into visual clips",
    status: "Running",
    statusColor: "bg-blue-500/20 text-blue-400",
    icon: Bot,
    lastActive: "Just now",
    tasksCompleted: 156,
    currentTask: "Generating Scene 3 of 16",
  },
  {
    name: "EditorAgent",
    description: "Stitches scenes, applies transitions, and syncs audio",
    status: "Complete",
    statusColor: "bg-green-500/20 text-green-400",
    icon: Scissors,
    lastActive: "5 minutes ago",
    tasksCompleted: 89,
    currentTask: "Finalizing Brand Awareness Video",
  },
  {
    name: "SchedulerAgent",
    description: "Orchestrates the pipeline, managing jobs and dependencies",
    status: "Running",
    statusColor: "bg-blue-500/20 text-blue-400",
    icon: Calendar,
    lastActive: "30 seconds ago",
    tasksCompleted: 234,
    currentTask: "Coordinating 3 active projects",
  },
  {
    name: "DeliveryAgent",
    description: "Packages final videos and assets for download",
    status: "Idle",
    statusColor: "bg-gray-500/20 text-gray-400",
    icon: Send,
    lastActive: "1 hour ago",
    tasksCompleted: 67,
    currentTask: null,
  },
  {
    name: "AuthManagerAgent",
    description: "Secures the platform and manages user sessions",
    status: "Running",
    statusColor: "bg-green-500/20 text-green-400",
    icon: ShieldCheck,
    lastActive: "Always active",
    tasksCompleted: 1247,
    currentTask: "Monitoring security",
  },
]

export default function AgentsPage() {
  const isMobile = useIsMobile()

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="min-h-full bg-black">
        <IOSPageHeader
          title="Agents"
          subtitle="AI workforce monitor"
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
          {/* Status Overview */}
          <motion.div
            className="grid grid-cols-2 gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="ios-card p-4 text-center">
              <div className="text-2xl font-bold text-emerald-400">4</div>
              <div className="text-[11px] text-white/50 mt-1">Active</div>
            </div>
            <div className="ios-card p-4 text-center">
              <div className="text-2xl font-bold text-cyan-400">3</div>
              <div className="text-[11px] text-white/50 mt-1">Running</div>
            </div>
            <div className="ios-card p-4 text-center">
              <div className="text-2xl font-bold text-purple-400">1,863</div>
              <div className="text-[11px] text-white/50 mt-1">Completed</div>
            </div>
            <div className="ios-card p-4 text-center">
              <div className="text-2xl font-bold text-white">99.8%</div>
              <div className="text-[11px] text-white/50 mt-1">Uptime</div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            className="flex gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <IOSButton variant="success" size="md" className="flex-1" icon={<Play className="w-4 h-4" />}>
              Start All
            </IOSButton>
            <IOSButton variant="secondary" size="md" className="flex-1" icon={<Pause className="w-4 h-4" />}>
              Pause All
            </IOSButton>
          </motion.div>

          {/* Active Agents */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <IOSSectionHeader title="Active Agents" />
            <div className="space-y-3">
              {agents.filter(a => a.status === 'Running').map((agent, index) => {
                const Icon = agent.icon
                return (
                  <motion.div
                    key={agent.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + index * 0.05 }}
                  >
                    <IOSCard variant="elevated" className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-indigo-500/30 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-6 h-6 text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-[15px] font-semibold text-white truncate">{agent.name}</h3>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 flex-shrink-0">
                              {agent.status}
                            </span>
                          </div>
                          {agent.currentTask && (
                            <p className="text-[13px] text-white/50 line-clamp-2">{agent.currentTask}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-[12px] text-white/40">
                            <span>{agent.tasksCompleted} tasks</span>
                            <span>{agent.lastActive}</span>
                          </div>
                        </div>
                      </div>
                    </IOSCard>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>

          {/* All Agents List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <IOSSectionHeader title="All Agents" />
            <IOSCard variant="grouped">
              {agents.map((agent) => {
                const Icon = agent.icon
                return (
                  <IOSListItem
                    key={agent.name}
                    icon={<Icon className="w-4 h-4" />}
                    accessory={
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          'text-[11px] px-2 py-0.5 rounded-full',
                          agent.status === 'Running' 
                            ? 'bg-cyan-500/20 text-cyan-400'
                            : agent.status === 'Complete'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-white/10 text-white/50'
                        )}>
                          {agent.status}
                        </span>
                        <ChevronRight className="w-4 h-4 text-white/30" />
                      </div>
                    }
                    onClick={() => hapticPress()}
                  >
                    <div>
                      <div className="text-[15px] font-medium">{agent.name}</div>
                      <div className="text-[13px] text-white/40">{agent.tasksCompleted} tasks completed</div>
                    </div>
                  </IOSListItem>
                )
              })}
            </IOSCard>
          </motion.div>
        </div>
      </div>
    )
  }

  // Desktop Layout
  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400 mb-2">
            Agent Monitor
          </h1>
          <p className="text-neutral-400">Monitor and control your AI agent workforce</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-green-500/30 hover:bg-green-600/10">
            <Play className="mr-2 h-4 w-4" />
            Start All
          </Button>
          <Button variant="outline" className="border-yellow-500/30 hover:bg-yellow-600/10">
            <Pause className="mr-2 h-4 w-4" />
            Pause All
          </Button>
        </div>
      </div>

      {/* Agent Status Overview */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-400">4</div>
            <p className="text-sm text-neutral-400">Active Agents</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">3</div>
            <p className="text-sm text-neutral-400">Running Tasks</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-400">1,863</div>
            <p className="text-sm text-neutral-400">Tasks Completed</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-cyan-400">99.8%</div>
            <p className="text-sm text-neutral-400">Uptime</p>
          </CardContent>
        </Card>
      </div>

      {/* Agent Details */}
      <div className="grid md:grid-cols-2 gap-6">
        {agents.map((agent) => {
          const Icon = agent.icon
          return (
            <Card
              key={agent.name}
              className="bg-white/5 border-white/10 backdrop-blur-md hover:bg-white/10 transition-all duration-300"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{agent.name}</CardTitle>
                      <Badge className={agent.statusColor}>
                        <Activity className="mr-1 h-3 w-3" />
                        {agent.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                      <Play className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                      <Pause className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                      <RotateCcw className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-neutral-400">{agent.description}</p>

                {agent.currentTask && (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                    <p className="text-sm font-medium text-blue-400">Current Task:</p>
                    <p className="text-sm text-neutral-300">{agent.currentTask}</p>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-neutral-400">Last Active:</span>
                  <span className="text-white">{agent.lastActive}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-neutral-400">Tasks Completed:</span>
                  <span className="text-purple-400 font-semibold">{agent.tasksCompleted}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

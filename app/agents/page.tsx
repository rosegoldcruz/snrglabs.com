"use client"

import { useState } from "react"
import MainLayout from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bot, Activity, Clock, AlertTriangle, CheckCircle, Pause, Play } from "lucide-react"

interface Agent {
  id: string
  name: string
  status: "active" | "idle" | "error"
  lastAction: string
  queueCount: number
  tokenUsage: number
  successRate: number
  isAuto: boolean
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([
    {
      id: "1",
      name: "Content Generator",
      status: "active",
      lastAction: "Generated TikTok script",
      queueCount: 3,
      tokenUsage: 1247,
      successRate: 98.5,
      isAuto: true,
    },
    {
      id: "2",
      name: "Image Creator",
      status: "idle",
      lastAction: "Created product image",
      queueCount: 0,
      tokenUsage: 892,
      successRate: 97.2,
      isAuto: true,
    },
    {
      id: "3",
      name: "SEO Optimizer",
      status: "active",
      lastAction: "Optimized blog post",
      queueCount: 2,
      tokenUsage: 634,
      successRate: 99.1,
      isAuto: false,
    },
    {
      id: "4",
      name: "Video Editor",
      status: "error",
      lastAction: "Failed to process video",
      queueCount: 1,
      tokenUsage: 1456,
      successRate: 94.8,
      isAuto: true,
    },
    {
      id: "5",
      name: "Voice Synthesizer",
      status: "active",
      lastAction: "Generated voice sample",
      queueCount: 1,
      tokenUsage: 723,
      successRate: 96.7,
      isAuto: true,
    },
    {
      id: "6",
      name: "Analytics Tracker",
      status: "idle",
      lastAction: "Updated campaign metrics",
      queueCount: 0,
      tokenUsage: 445,
      successRate: 99.8,
      isAuto: true,
    },
    {
      id: "7",
      name: "Music Generator",
      status: "active",
      lastAction: "Created background music",
      queueCount: 2,
      tokenUsage: 1089,
      successRate: 95.3,
      isAuto: false,
    },
    {
      id: "8",
      name: "Campaign Manager",
      status: "idle",
      lastAction: "Scheduled social posts",
      queueCount: 0,
      tokenUsage: 567,
      successRate: 98.9,
      isAuto: true,
    },
  ])

  const toggleAgentMode = (agentId: string) => {
    setAgents((prev) => prev.map((agent) => (agent.id === agentId ? { ...agent, isAuto: !agent.isAuto } : agent)))
  }

  const getStatusIcon = (status: Agent["status"]) => {
    switch (status) {
      case "active":
        return <Activity className="w-4 h-4 text-green-400" />
      case "idle":
        return <Clock className="w-4 h-4 text-yellow-400" />
      case "error":
        return <AlertTriangle className="w-4 h-4 text-red-400" />
    }
  }

  const getStatusColor = (status: Agent["status"]) => {
    switch (status) {
      case "active":
        return "border-green-500/30 bg-green-500/10"
      case "idle":
        return "border-yellow-500/30 bg-yellow-500/10"
      case "error":
        return "border-red-500/30 bg-red-500/10"
    }
  }

  const errorAgents = agents.filter((agent) => agent.status === "error")

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">AI Agents</h1>
            <p className="text-gray-400 mt-1">Monitor and control your AI workforce</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Pause className="w-4 h-4 mr-2" />
              Pause All
            </Button>
            <Button variant="neon">
              <Play className="w-4 h-4 mr-2" />
              Resume All
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {errorAgents.length > 0 && (
          <Card className="border-red-500/30 bg-red-500/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <div>
                  <p className="font-medium text-red-400">Agent Error Detected</p>
                  <p className="text-sm text-red-300">
                    {errorAgents.length} agent(s) require attention: {errorAgents.map((a) => a.name).join(", ")}
                  </p>
                </div>
                <Button size="sm" variant="outline" className="ml-auto">
                  Fix Issues
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {agents.map((agent) => (
            <Card key={agent.id} className={getStatusColor(agent.status)}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5 text-purple-400" />
                    <CardTitle className="text-sm">{agent.name}</CardTitle>
                  </div>
                  {getStatusIcon(agent.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Last Action</span>
                    <span className="text-gray-300">{agent.lastAction}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Queue</span>
                    <span className="text-gray-300">{agent.queueCount} tasks</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Tokens</span>
                    <span className="text-gray-300">{agent.tokenUsage.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Success Rate</span>
                    <span className="text-green-400">{agent.successRate}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Mode</span>
                  <Button
                    size="sm"
                    variant={agent.isAuto ? "default" : "outline"}
                    onClick={() => toggleAgentMode(agent.id)}
                    className="text-xs px-3 py-1"
                  >
                    {agent.isAuto ? "Auto" : "Manual"}
                  </Button>
                </div>

                {agent.status === "error" && (
                  <Button size="sm" variant="outline" className="w-full text-xs">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Restart Agent
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-400">
                {agents.filter((a) => a.status === "active").length}
              </div>
              <p className="text-sm text-gray-400">Active Agents</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-400">
                {agents.reduce((sum, agent) => sum + agent.queueCount, 0)}
              </div>
              <p className="text-sm text-gray-400">Queued Tasks</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-400">
                {agents.reduce((sum, agent) => sum + agent.tokenUsage, 0).toLocaleString()}
              </div>
              <p className="text-sm text-gray-400">Total Tokens</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-400">
                {(agents.reduce((sum, agent) => sum + agent.successRate, 0) / agents.length).toFixed(1)}%
              </div>
              <p className="text-sm text-gray-400">Avg Success Rate</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}

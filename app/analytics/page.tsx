"use client"

import MainLayout from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, TrendingUp, Eye, MousePointer, DollarSign, Users } from "lucide-react"

const performanceData = [
  { name: "TikTok Campaign", views: 125000, ctr: 3.2, roi: 245 },
  { name: "Instagram Ads", views: 89000, ctr: 2.8, roi: 189 },
  { name: "YouTube Video", views: 67000, ctr: 4.1, roi: 312 },
  { name: "Facebook Posts", views: 45000, ctr: 2.1, roi: 156 },
]

const trendingTopics = [
  { topic: "AI Tools", growth: "+45%", color: "text-green-400" },
  { topic: "Productivity", growth: "+32%", color: "text-green-400" },
  { topic: "Remote Work", growth: "+28%", color: "text-green-400" },
  { topic: "Sustainability", growth: "-12%", color: "text-red-400" },
]

export default function AnalyticsPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Analytics Dashboard</h1>
          <p className="text-gray-400 mt-1">Track your campaign performance and insights</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Views</p>
                  <p className="text-2xl font-bold">326K</p>
                  <p className="text-xs text-green-400">+12% from last month</p>
                </div>
                <Eye className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Click Rate</p>
                  <p className="text-2xl font-bold">3.1%</p>
                  <p className="text-xs text-green-400">+0.3% from last month</p>
                </div>
                <MousePointer className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">ROI</p>
                  <p className="text-2xl font-bold">225%</p>
                  <p className="text-xs text-green-400">+18% from last month</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Conversions</p>
                  <p className="text-2xl font-bold">1,247</p>
                  <p className="text-xs text-green-400">+24% from last month</p>
                </div>
                <Users className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Performance Chart */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Campaign Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceData.map((campaign, index) => (
                    <div key={index} className="p-4 bg-gray-800/30 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">{campaign.name}</h4>
                        <span className="text-sm text-gray-400">{campaign.views.toLocaleString()} views</span>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400">CTR</p>
                          <p className="font-semibold text-blue-400">{campaign.ctr}%</p>
                        </div>
                        <div>
                          <p className="text-gray-400">ROI</p>
                          <p className="font-semibold text-green-400">{campaign.roi}%</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Status</p>
                          <p className="font-semibold text-purple-400">Active</p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3">
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(campaign.ctr * 20, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Trending Topics */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Trending Topics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trendingTopics.map((trend, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                      <span className="font-medium">{trend.topic}</span>
                      <span className={`text-sm font-semibold ${trend.color}`}>{trend.growth}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <button className="w-full p-3 text-left bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors">
                  <p className="font-medium">Export Report</p>
                  <p className="text-xs text-gray-400">Download analytics data</p>
                </button>
                <button className="w-full p-3 text-left bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors">
                  <p className="font-medium">Schedule Report</p>
                  <p className="text-xs text-gray-400">Get weekly insights</p>
                </button>
                <button className="w-full p-3 text-left bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors">
                  <p className="font-medium">Campaign Optimizer</p>
                  <p className="text-xs text-gray-400">AI-powered suggestions</p>
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

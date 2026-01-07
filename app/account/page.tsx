"use client"

import { useState } from "react"
import MainLayout from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { User, CreditCard, Calendar, Crown, Zap, Check } from "lucide-react"

const plans = [
  {
    name: "Starter",
    price: 29,
    credits: 1000,
    features: ["Basic AI Generation", "720p Video Quality", "Email Support", "5 Projects"],
    popular: false,
  },
  {
    name: "Professional",
    price: 79,
    credits: 5000,
    features: [
      "Advanced AI Models",
      "4K Video Quality",
      "Priority Support",
      "Unlimited Projects",
      "Voice Cloning",
      "Custom Branding",
    ],
    popular: true,
  },
  {
    name: "Enterprise",
    price: 199,
    credits: 15000,
    features: [
      "All Pro Features",
      "API Access",
      "Dedicated Support",
      "Custom Integrations",
      "Team Collaboration",
      "White-label Solution",
    ],
    popular: false,
  },
]

export default function AccountPage() {
  const [currentPlan] = useState("Professional")
  const [creditsUsed] = useState(3247)
  const [creditsTotal] = useState(5000)
  const [nextRenewal] = useState("March 15, 2024")

  const creditPercentage = (creditsUsed / creditsTotal) * 100

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Account Settings</h1>
          <p className="text-gray-400 mt-1">Manage your subscription and account preferences</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Account Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Account Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400">Email</label>
                  <p className="font-medium">creator@aeon.ai</p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Current Plan</label>
                  <p className="font-medium flex items-center gap-2">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    {currentPlan}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Next Renewal</label>
                  <p className="font-medium">{nextRenewal}</p>
                </div>
                <Button variant="outline" className="w-full">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Update Payment Method
                </Button>
              </CardContent>
            </Card>

            {/* Credits Usage */}
            <Card>
              <CardHeader>
                <CardTitle>Credits Usage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-400">
                    {(creditsTotal - creditsUsed).toLocaleString()}
                  </div>
                  <p className="text-sm text-gray-400">credits remaining</p>
                </div>

                <Progress value={creditPercentage} className="h-3" />

                <div className="flex justify-between text-sm text-gray-400">
                  <span>{creditsUsed.toLocaleString()} used</span>
                  <span>{creditsTotal.toLocaleString()} total</span>
                </div>

                <Button variant="gold" className="w-full">
                  <Zap className="w-4 h-4 mr-2" />
                  Buy More Credits
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Plan Cards */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Choose Your Plan</h2>
              <p className="text-gray-400">Upgrade or downgrade your subscription anytime</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <Card
                  key={plan.name}
                  className={`relative ${
                    plan.popular
                      ? "border-purple-500/50 bg-purple-500/5"
                      : plan.name === currentPlan
                        ? "border-green-500/50 bg-green-500/5"
                        : ""
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <CardHeader className="text-center">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <div className="text-3xl font-bold">
                      ${plan.price}
                      <span className="text-sm font-normal text-gray-400">/month</span>
                    </div>
                    <p className="text-sm text-gray-400">{plan.credits.toLocaleString()} credits/month</p>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      className="w-full"
                      variant={plan.name === currentPlan ? "outline" : plan.popular ? "default" : "outline"}
                      disabled={plan.name === currentPlan}
                    >
                      {plan.name === currentPlan ? "Current Plan" : "Choose Plan"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Billing History */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Billing History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { date: "Feb 15, 2024", amount: "$79.00", status: "Paid", plan: "Professional" },
                    { date: "Jan 15, 2024", amount: "$79.00", status: "Paid", plan: "Professional" },
                    { date: "Dec 15, 2023", amount: "$29.00", status: "Paid", plan: "Starter" },
                  ].map((invoice, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                      <div>
                        <p className="font-medium">{invoice.plan} Plan</p>
                        <p className="text-sm text-gray-400">{invoice.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{invoice.amount}</p>
                        <p className="text-sm text-green-400">{invoice.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

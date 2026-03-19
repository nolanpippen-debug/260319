"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, Target, Calendar, Edit2, Check, X, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { cn } from "@/lib/utils"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

interface SalesSummaryProps {
  currentYear: number
  currentMonth: number
  totalMonthlySales: number
  monthlyTarget: number
  dailyAverage: number
  daysWithSales: number
  dailySalesTrend: Array<{
    date: string
    dayLabel: string
    sales: number
  }>
  onUpdateTarget: (target: number) => void
  onDeleteSalesByDate: (date: string) => void
}

export function SalesSummary({
  currentYear,
  currentMonth,
  totalMonthlySales,
  monthlyTarget,
  dailyAverage,
  daysWithSales,
  dailySalesTrend,
  onUpdateTarget,
  onDeleteSalesByDate,
}: SalesSummaryProps) {
  const [isEditingTarget, setIsEditingTarget] = useState(false)
  const [targetInput, setTargetInput] = useState(monthlyTarget.toString())
  const [deleteDate, setDeleteDate] = useState("")

  const achievementRate = monthlyTarget > 0 
    ? Math.round((totalMonthlySales / monthlyTarget) * 100) 
    : 0

  const handleSaveTarget = () => {
    const newTarget = parseInt(targetInput, 10) || 0
    onUpdateTarget(newTarget)
    setIsEditingTarget(false)
  }

  const handleCancelEdit = () => {
    setTargetInput(monthlyTarget.toString())
    setIsEditingTarget(false)
  }

  const handleDeleteSales = () => {
    if (!deleteDate) return

    const shouldDelete = window.confirm(`${deleteDate} 매출을 삭제할까요?`)
    if (!shouldDelete) return

    onDeleteSalesByDate(deleteDate)
    setDeleteDate("")
  }

  const chartConfig = {
    sales: {
      label: "일일 매출",
      color: "#14b8a6",
    },
  }

  return (
    <div className="bg-card rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-foreground mb-4">
        {currentYear}년 {currentMonth + 1}월 매출 현황
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm">총 매출</span>
          </div>
          <p className="text-2xl font-bold text-foreground">
            {totalMonthlySales.toLocaleString()}원
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-4">
          <div className="mb-3">
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={deleteDate}
                onChange={(e) => setDeleteDate(e.target.value)}
                className="h-8 text-sm bg-input"
              />
              <Button
                type="button"
                onClick={handleDeleteSales}
                disabled={!deleteDate}
                className="h-8 rounded-full bg-red-500 px-3 text-xs font-semibold text-white shadow-sm hover:bg-red-600"
              >
                <Trash2 className="mr-1 h-3.5 w-3.5" />
                삭제
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Target className="h-4 w-4" />
              <span className="text-sm">월 목표</span>
            </div>
            {!isEditingTarget && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setIsEditingTarget(true)}
              >
                <Edit2 className="h-3 w-3" />
              </Button>
            )}
          </div>
          {isEditingTarget ? (
            <div className="flex items-center gap-1">
              <Input
                type="number"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="h-8 text-sm bg-input"
                autoFocus
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-green-600"
                onClick={handleSaveTarget}
              >
                <Check className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={handleCancelEdit}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <p className="text-2xl font-bold text-secondary">
              {monthlyTarget.toLocaleString()}원
            </p>
          )}
        </div>

        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Calendar className="h-4 w-4" />
            <span className="text-sm">일평균 매출</span>
          </div>
          <p className="text-2xl font-bold text-foreground">
            {Math.round(dailyAverage).toLocaleString()}원
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {daysWithSales}일 기준
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            {achievementRate >= 100 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
            <span className="text-sm">목표 달성률</span>
          </div>
          <p
            className={cn(
              "text-2xl font-bold",
              achievementRate >= 100 ? "text-green-600" : "text-destructive"
            )}
          >
            {achievementRate}%
          </p>
          {monthlyTarget > 0 && (
            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full transition-all duration-500",
                  achievementRate >= 100 ? "bg-green-500" : "bg-primary"
                )}
                style={{ width: `${Math.min(achievementRate, 100)}%` }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-lg bg-muted/50 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium text-foreground">일일 매출 추이</p>
          <p className="text-xs text-muted-foreground">청록색 선 그래프</p>
        </div>
        {dailySalesTrend.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-52 w-full">
            <LineChart data={dailySalesTrend} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="dayLabel"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval="preserveStartEnd"
              />
              <YAxis
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                tickLine={false}
                axisLine={false}
                width={40}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.date ?? ""}
                    formatter={(value) => [`${Number(value).toLocaleString()}원`, "일일 매출"]}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="var(--color-sales)"
                strokeWidth={3}
                dot={{ r: 4, fill: "var(--color-sales)" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ChartContainer>
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">
            표시할 일일 매출 데이터가 없습니다.
          </p>
        )}
      </div>
    </div>
  )
}

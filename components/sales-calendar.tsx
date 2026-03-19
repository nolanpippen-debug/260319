"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { MonthlyData } from "@/lib/types"

interface SalesCalendarProps {
  currentYear: number
  currentMonth: number
  selectedYear: number | null
  selectedMonth: number | null
  selectedDay: number | null
  todayYear: number
  todayMonth: number
  todayDay: number
  monthlyData: MonthlyData
  dailyAverage: number
  onDateSelect: (year: number, month: number, day: number) => void
  onMonthChange: (direction: "prev" | "next") => void
}

const DAYS = ["일", "월", "화", "수", "목", "금", "토"]

export function SalesCalendar({
  currentYear,
  currentMonth,
  selectedYear,
  selectedMonth,
  selectedDay,
  todayYear,
  todayMonth,
  todayDay,
  monthlyData,
  dailyAverage,
  onDateSelect,
  onMonthChange,
}: SalesCalendarProps) {
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1)
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0)
  const startingDayOfWeek = firstDayOfMonth.getDay()
  const daysInMonth = lastDayOfMonth.getDate()

  const isToday = (day: number) => {
    return (
      todayYear === currentYear &&
      todayMonth === currentMonth &&
      todayDay === day
    )
  }

  const isSelected = (day: number) => {
    return (
      selectedYear === currentYear &&
      selectedMonth === currentMonth &&
      selectedDay === day
    )
  }

  const getDaySalesStatus = (day: number): "above" | "below" | "none" => {
    const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    const dailySales = monthlyData[dateKey]
    
    if (!dailySales || dailySales.totalSales === 0) return "none"
    if (dailyAverage === 0) return "none"
    
    return dailySales.totalSales >= dailyAverage ? "above" : "below"
  }

  const getDaySales = (day: number): number => {
    const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    return monthlyData[dateKey]?.totalSales || 0
  }

  const calendarDays: (number | null)[] = []
  
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null)
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  return (
    <div className="bg-card rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onMonthChange("prev")}
          className="text-foreground hover:bg-muted"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-xl font-bold text-foreground">
          {currentYear}년 {currentMonth + 1}월
        </h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onMonthChange("next")}
          className="text-foreground hover:bg-muted"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS.map((day, index) => (
          <div
            key={day}
            className={cn(
              "text-center text-sm font-medium py-2",
              index === 0 && "text-destructive",
              index === 6 && "text-blue-500"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="h-20" />
          }

          const salesStatus = getDaySalesStatus(day)
          const sales = getDaySales(day)

          return (
            <button
              key={day}
              onClick={() => onDateSelect(currentYear, currentMonth, day)}
              className={cn(
                "h-20 rounded-lg flex flex-col items-center justify-start p-2 transition-all",
                "hover:ring-2 hover:ring-primary/50",
                isToday(day) && "bg-primary text-primary-foreground font-bold",
                isSelected(day) && !isToday(day) && "ring-2 ring-secondary bg-secondary/10",
                !isToday(day) && !isSelected(day) && "hover:bg-muted",
                salesStatus === "above" && !isToday(day) && "bg-sales-above/20 text-sales-above",
                salesStatus === "below" && !isToday(day) && "bg-sales-below/20 text-sales-below"
              )}
            >
              <span
                className={cn(
                  "text-sm font-medium",
                  isToday(day) && "text-primary-foreground",
                  !isToday(day) && index % 7 === 0 && "text-destructive",
                  !isToday(day) && index % 7 === 6 && "text-blue-500"
                )}
              >
                {day}
              </span>
              {sales > 0 && (
                <span
                  className={cn(
                    "text-xs mt-1 font-medium",
                    isToday(day) && "text-primary-foreground/80",
                    salesStatus === "above" && !isToday(day) && "text-sales-above",
                    salesStatus === "below" && !isToday(day) && "text-sales-below"
                  )}
                >
                  {(sales / 10000).toFixed(0)}만
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-sales-above/30" />
          <span className="text-muted-foreground">평균 이상</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-sales-below/30" />
          <span className="text-muted-foreground">평균 미만</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-primary" />
          <span className="text-muted-foreground">오늘</span>
        </div>
      </div>
    </div>
  )
}

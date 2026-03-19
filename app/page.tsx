"use client"

import { useState, useMemo, useCallback, useEffect } from "react"
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore"
import { Store } from "lucide-react"
import { SalesCalendar } from "@/components/sales-calendar"
import { OrderInput } from "@/components/order-input"
import { SalesSummary } from "@/components/sales-summary"
import { db } from "@/lib/firebase"
import type { MenuItem, MonthlyData, MonthlyTarget } from "@/lib/types"

// 완전히 정적인 샘플 데이터 (Hydration 오류 방지)
const STATIC_SAMPLE_DATA: MonthlyData = {
  "2026-03-01": { date: "2026-03-01", items: [{ id: "2026-03-01-0", name: "김치찌개", quantity: 15, price: 9000 }, { id: "2026-03-01-1", name: "불고기정식", quantity: 8, price: 12000 }], totalSales: 231000 },
  "2026-03-02": { date: "2026-03-02", items: [{ id: "2026-03-02-0", name: "된장찌개", quantity: 12, price: 8000 }, { id: "2026-03-02-1", name: "비빔밥", quantity: 20, price: 9000 }], totalSales: 276000 },
  "2026-03-03": { date: "2026-03-03", items: [{ id: "2026-03-03-0", name: "삼겹살", quantity: 18, price: 15000 }, { id: "2026-03-03-1", name: "냉면", quantity: 10, price: 10000 }], totalSales: 370000 },
  "2026-03-04": { date: "2026-03-04", items: [{ id: "2026-03-04-0", name: "김치찌개", quantity: 10, price: 9000 }, { id: "2026-03-04-1", name: "된장찌개", quantity: 8, price: 8000 }], totalSales: 154000 },
  "2026-03-05": { date: "2026-03-05", items: [{ id: "2026-03-05-0", name: "불고기정식", quantity: 22, price: 12000 }, { id: "2026-03-05-1", name: "비빔밥", quantity: 15, price: 9000 }], totalSales: 399000 },
  "2026-03-06": { date: "2026-03-06", items: [{ id: "2026-03-06-0", name: "삼겹살", quantity: 8, price: 15000 }, { id: "2026-03-06-1", name: "김치찌개", quantity: 12, price: 9000 }], totalSales: 228000 },
  "2026-03-07": { date: "2026-03-07", items: [{ id: "2026-03-07-0", name: "냉면", quantity: 25, price: 10000 }, { id: "2026-03-07-1", name: "된장찌개", quantity: 18, price: 8000 }], totalSales: 394000 },
  "2026-03-08": { date: "2026-03-08", items: [{ id: "2026-03-08-0", name: "비빔밥", quantity: 14, price: 9000 }, { id: "2026-03-08-1", name: "불고기정식", quantity: 10, price: 12000 }], totalSales: 246000 },
  "2026-03-09": { date: "2026-03-09", items: [{ id: "2026-03-09-0", name: "김치찌개", quantity: 20, price: 9000 }, { id: "2026-03-09-1", name: "삼겹살", quantity: 12, price: 15000 }], totalSales: 360000 },
  "2026-03-10": { date: "2026-03-10", items: [{ id: "2026-03-10-0", name: "된장찌개", quantity: 16, price: 8000 }, { id: "2026-03-10-1", name: "냉면", quantity: 14, price: 10000 }], totalSales: 268000 },
  "2026-03-11": { date: "2026-03-11", items: [{ id: "2026-03-11-0", name: "불고기정식", quantity: 18, price: 12000 }, { id: "2026-03-11-1", name: "비빔밥", quantity: 22, price: 9000 }], totalSales: 414000 },
  "2026-03-12": { date: "2026-03-12", items: [{ id: "2026-03-12-0", name: "삼겹살", quantity: 10, price: 15000 }, { id: "2026-03-12-1", name: "김치찌개", quantity: 8, price: 9000 }], totalSales: 222000 },
  "2026-03-13": { date: "2026-03-13", items: [{ id: "2026-03-13-0", name: "냉면", quantity: 20, price: 10000 }, { id: "2026-03-13-1", name: "된장찌개", quantity: 15, price: 8000 }], totalSales: 320000 },
  "2026-03-14": { date: "2026-03-14", items: [{ id: "2026-03-14-0", name: "비빔밥", quantity: 12, price: 9000 }, { id: "2026-03-14-1", name: "불고기정식", quantity: 14, price: 12000 }], totalSales: 276000 },
  "2026-03-15": { date: "2026-03-15", items: [{ id: "2026-03-15-0", name: "김치찌개", quantity: 25, price: 9000 }, { id: "2026-03-15-1", name: "삼겹살", quantity: 15, price: 15000 }], totalSales: 450000 },
  "2026-03-16": { date: "2026-03-16", items: [{ id: "2026-03-16-0", name: "된장찌개", quantity: 10, price: 8000 }, { id: "2026-03-16-1", name: "냉면", quantity: 8, price: 10000 }], totalSales: 160000 },
  "2026-03-17": { date: "2026-03-17", items: [{ id: "2026-03-17-0", name: "불고기정식", quantity: 16, price: 12000 }, { id: "2026-03-17-1", name: "비빔밥", quantity: 18, price: 9000 }], totalSales: 354000 },
  "2026-03-18": { date: "2026-03-18", items: [{ id: "2026-03-18-0", name: "삼겹살", quantity: 20, price: 15000 }, { id: "2026-03-18-1", name: "김치찌개", quantity: 14, price: 9000 }], totalSales: 426000 },
}

// 오늘 날짜 (고정 숫자로 저장)
const TODAY_YEAR = 2026
const TODAY_MONTH = 2 // 3월 (0-indexed)
const TODAY_DAY = 19
const SALES_DOC_REF = doc(db, "sales-management", "restaurant-main")

interface FirestoreSalesDocument {
  currentYear?: number
  currentMonth?: number
  monthlyData?: MonthlyData
  monthlyTargets?: MonthlyTarget
}

export default function SalesManagementPage() {
  const [currentYear, setCurrentYear] = useState(TODAY_YEAR)
  const [currentMonth, setCurrentMonth] = useState(TODAY_MONTH)
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [monthlyData, setMonthlyData] = useState<MonthlyData>(STATIC_SAMPLE_DATA)
  const [monthlyTargets, setMonthlyTargets] = useState<MonthlyTarget>({
    "2026-03": 5000000,
  })
  const [isDataLoaded, setIsDataLoaded] = useState(false)

  const currentMonthKey = useMemo(() => {
    return `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`
  }, [currentYear, currentMonth])

  const selectedDateKey = useMemo(() => {
    if (selectedYear === null || selectedMonth === null || selectedDay === null) return null
    return `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`
  }, [selectedYear, selectedMonth, selectedDay])

  const currentMonthData = useMemo(() => {
    const data: MonthlyData = {}
    Object.keys(monthlyData).forEach((key) => {
      if (key.startsWith(currentMonthKey)) {
        data[key] = monthlyData[key]
      }
    })
    return data
  }, [monthlyData, currentMonthKey])

  const { totalMonthlySales, dailyAverage, daysWithSales } = useMemo(() => {
    const salesDays = Object.values(currentMonthData).filter((d) => d.totalSales > 0)
    const total = salesDays.reduce((sum, d) => sum + d.totalSales, 0)
    const days = salesDays.length
    return {
      totalMonthlySales: total,
      dailyAverage: days > 0 ? total / days : 0,
      daysWithSales: days,
    }
  }, [currentMonthData])

  const dailySalesTrend = useMemo(() => {
    return Object.entries(currentMonthData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({
        date,
        dayLabel: date.slice(8, 10),
        sales: data.totalSales,
      }))
  }, [currentMonthData])

  const currentItems = useMemo(() => {
    if (!selectedDateKey) return []
    return monthlyData[selectedDateKey]?.items || []
  }, [monthlyData, selectedDateKey])

  const handleMonthChange = useCallback((direction: "prev" | "next") => {
    if (direction === "prev") {
      setCurrentMonth((prev) => {
        if (prev === 0) {
          setCurrentYear((y) => y - 1)
          return 11
        }
        return prev - 1
      })
    } else {
      setCurrentMonth((prev) => {
        if (prev === 11) {
          setCurrentYear((y) => y + 1)
          return 0
        }
        return prev + 1
      })
    }
  }, [])

  const handleDateSelect = useCallback((year: number, month: number, day: number) => {
    setSelectedYear(year)
    setSelectedMonth(month)
    setSelectedDay(day)
  }, [])

  const handleAddItem = useCallback((item: Omit<MenuItem, "id">) => {
    if (!selectedDateKey) return

    const newItem: MenuItem = {
      ...item,
      id: `${selectedDateKey}-${Math.random().toString(36).substr(2, 9)}`,
    }

    setMonthlyData((prev) => {
      const existingData = prev[selectedDateKey] || {
        date: selectedDateKey,
        items: [],
        totalSales: 0,
      }
      const newItems = [...existingData.items, newItem]
      const newTotal = newItems.reduce((sum, i) => sum + i.quantity * i.price, 0)
      return {
        ...prev,
        [selectedDateKey]: {
          ...existingData,
          items: newItems,
          totalSales: newTotal,
        },
      }
    })
  }, [selectedDateKey])

  const handleRemoveItem = useCallback((id: string) => {
    if (!selectedDateKey) return

    setMonthlyData((prev) => {
      const existingData = prev[selectedDateKey]
      if (!existingData) return prev

      const newItems = existingData.items.filter((item) => item.id !== id)
      const newTotal = newItems.reduce((sum, i) => sum + i.quantity * i.price, 0)
      return {
        ...prev,
        [selectedDateKey]: {
          ...existingData,
          items: newItems,
          totalSales: newTotal,
        },
      }
    })
  }, [selectedDateKey])

  const handleUpdateItem = useCallback((id: string, field: keyof MenuItem, value: string | number) => {
    if (!selectedDateKey) return

    setMonthlyData((prev) => {
      const existingData = prev[selectedDateKey]
      if (!existingData) return prev

      const newItems = existingData.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
      const newTotal = newItems.reduce((sum, i) => sum + i.quantity * i.price, 0)
      return {
        ...prev,
        [selectedDateKey]: {
          ...existingData,
          items: newItems,
          totalSales: newTotal,
        },
      }
    })
  }, [selectedDateKey])

  const handleUpdateTarget = useCallback((target: number) => {
    setMonthlyTargets((prev) => ({
      ...prev,
      [currentMonthKey]: target,
    }))
  }, [currentMonthKey])

  const handleDeleteSalesByDate = useCallback((date: string) => {
    setMonthlyData((prev) => {
      if (!prev[date]) return prev

      const nextData = { ...prev }
      delete nextData[date]
      return nextData
    })
  }, [])

  useEffect(() => {
    let isMounted = true

    const loadSalesData = async () => {
      try {
        const snapshot = await getDoc(SALES_DOC_REF)
        if (!isMounted || !snapshot.exists()) return

        const data = snapshot.data() as FirestoreSalesDocument

        if (typeof data.currentYear === "number") {
          setCurrentYear(data.currentYear)
        }
        if (typeof data.currentMonth === "number") {
          setCurrentMonth(data.currentMonth)
        }
        if (data.monthlyData) {
          setMonthlyData(data.monthlyData)
        }
        if (data.monthlyTargets) {
          setMonthlyTargets(data.monthlyTargets)
        }
      } catch (error) {
        console.error("Firestore 데이터 로드 실패:", error)
      } finally {
        if (isMounted) {
          setIsDataLoaded(true)
        }
      }
    }

    loadSalesData()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!isDataLoaded) return

    const saveTimer = window.setTimeout(() => {
      setDoc(
        SALES_DOC_REF,
        {
          currentYear,
          currentMonth,
          monthlyData,
          monthlyTargets,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((error) => {
        console.error("Firestore 데이터 저장 실패:", error)
      })
    }, 300)

    return () => {
      window.clearTimeout(saveTimer)
    }
  }, [isDataLoaded, currentYear, currentMonth, monthlyData, monthlyTargets])

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-lg p-2">
              <Store className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">매출 관리</h1>
              <p className="text-sm text-muted-foreground">음식점 주문 및 매출 현황</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SalesCalendar
              currentYear={currentYear}
              currentMonth={currentMonth}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              selectedDay={selectedDay}
              todayYear={TODAY_YEAR}
              todayMonth={TODAY_MONTH}
              todayDay={TODAY_DAY}
              monthlyData={currentMonthData}
              dailyAverage={dailyAverage}
              onDateSelect={handleDateSelect}
              onMonthChange={handleMonthChange}
            />
          </div>

          <div className="space-y-6">
            <SalesSummary
              currentYear={currentYear}
              currentMonth={currentMonth}
              totalMonthlySales={totalMonthlySales}
              monthlyTarget={monthlyTargets[currentMonthKey] || 0}
              dailyAverage={dailyAverage}
              daysWithSales={daysWithSales}
              dailySalesTrend={dailySalesTrend}
              onUpdateTarget={handleUpdateTarget}
              onDeleteSalesByDate={handleDeleteSalesByDate}
            />

            <OrderInput
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              selectedDay={selectedDay}
              items={currentItems}
              onAddItem={handleAddItem}
              onRemoveItem={handleRemoveItem}
              onUpdateItem={handleUpdateItem}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

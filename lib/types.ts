export interface MenuItem {
  id: string
  name: string
  quantity: number
  price: number
}

export interface DailySales {
  date: string
  items: MenuItem[]
  totalSales: number
}

export interface MonthlyData {
  [date: string]: DailySales
}

export interface MonthlyTarget {
  [yearMonth: string]: number
}

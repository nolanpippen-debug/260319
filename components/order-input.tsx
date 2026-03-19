"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { MenuItem } from "@/lib/types"

interface OrderInputProps {
  selectedYear: number | null
  selectedMonth: number | null
  selectedDay: number | null
  items: MenuItem[]
  onAddItem: (item: Omit<MenuItem, "id">) => void
  onRemoveItem: (id: string) => void
  onUpdateItem: (id: string, field: keyof MenuItem, value: string | number) => void
}

export function OrderInput({
  selectedYear,
  selectedMonth,
  selectedDay,
  items,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
}: OrderInputProps) {
  const [newItemName, setNewItemName] = useState("")
  const [newItemQuantity, setNewItemQuantity] = useState("")
  const [newItemPrice, setNewItemPrice] = useState("")

  const handleAddItem = () => {
    if (!newItemName || !newItemQuantity || !newItemPrice) return

    onAddItem({
      name: newItemName,
      quantity: parseInt(newItemQuantity, 10),
      price: parseInt(newItemPrice, 10),
    })

    setNewItemName("")
    setNewItemQuantity("")
    setNewItemPrice("")
  }

  const hasSelectedDate = selectedYear !== null && selectedMonth !== null && selectedDay !== null

  if (!hasSelectedDate) {
    return (
      <div className="bg-card rounded-xl shadow-lg p-6 h-full flex items-center justify-center">
        <p className="text-muted-foreground text-center">
          캘린더에서 날짜를 선택해주세요
        </p>
      </div>
    )
  }

  const totalSales = items.reduce((sum, item) => sum + item.quantity * item.price, 0)

  return (
    <div className="bg-card rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-foreground mb-4">
        {selectedYear}년 {selectedMonth! + 1}월 {selectedDay}일 주문 입력
      </h3>

      <div className="space-y-4">
        <div className="grid grid-cols-12 gap-2 text-sm font-medium text-muted-foreground">
          <div className="col-span-5">메뉴명</div>
          <div className="col-span-2">수량</div>
          <div className="col-span-4">판매가</div>
          <div className="col-span-1"></div>
        </div>

        {items.map((item) => (
          <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
            <Input
              value={item.name}
              onChange={(e) => onUpdateItem(item.id, "name", e.target.value)}
              className="col-span-5 bg-input"
              placeholder="메뉴명"
            />
            <Input
              type="number"
              value={item.quantity}
              onChange={(e) =>
                onUpdateItem(item.id, "quantity", parseInt(e.target.value, 10) || 0)
              }
              className="col-span-2 bg-input"
              min="0"
            />
            <Input
              type="number"
              value={item.price}
              onChange={(e) =>
                onUpdateItem(item.id, "price", parseInt(e.target.value, 10) || 0)
              }
              className="col-span-4 bg-input"
              min="0"
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onRemoveItem(item.id)}
              className="col-span-1 text-destructive hover:text-destructive/80 hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <div className="grid grid-cols-12 gap-2 items-center pt-2 border-t border-border">
          <Input
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="col-span-5 bg-input"
            placeholder="새 메뉴 추가"
          />
          <Input
            type="number"
            value={newItemQuantity}
            onChange={(e) => setNewItemQuantity(e.target.value)}
            className="col-span-2 bg-input"
            placeholder="수량"
            min="0"
          />
          <Input
            type="number"
            value={newItemPrice}
            onChange={(e) => setNewItemPrice(e.target.value)}
            className="col-span-4 bg-input"
            placeholder="가격"
            min="0"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleAddItem}
            className="col-span-1 text-primary hover:text-primary/80 hover:bg-primary/10"
            disabled={!newItemName || !newItemQuantity || !newItemPrice}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-foreground">총 매출</span>
          <span className="text-2xl font-bold text-primary">
            {totalSales.toLocaleString()}원
          </span>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Search, Utensils } from "lucide-react"
import { analyzeFood } from '@/app/nutrition/actions'
import { toast } from "sonner"

interface FoodAnalysisResult {
  food_name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  analysis: string
}

export function FoodAnalyzer() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<FoodAnalysisResult | null>(null)

  const handleAnalyze = async () => {
    if (!query.trim()) return

    setLoading(true)
    setResult(null)
    
    try {
      const data = await analyzeFood(query)
      if (data) {
        setResult(data)
      } else {
        toast.error("Không thể nhận diện món ăn này. Vui lòng thử lại.")
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi phân tích.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Utensils className="h-5 w-5 text-primary" />
          Tra cứu dinh dưỡng AI
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input 
            placeholder="VD: 1 bát phở bò, 1 quả táo..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
          />
          <Button onClick={handleAnalyze} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {result && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-lg capitalize">{result.food_name}</h3>
              <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-bold">
                {result.calories} kcal
              </span>
            </div>
            
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div className="bg-background p-2 rounded border">
                <div className="font-bold text-blue-600">{result.protein}g</div>
                <div className="text-xs text-muted-foreground">Protein</div>
              </div>
              <div className="bg-background p-2 rounded border">
                <div className="font-bold text-green-600">{result.carbs}g</div>
                <div className="text-xs text-muted-foreground">Carbs</div>
              </div>
              <div className="bg-background p-2 rounded border">
                <div className="font-bold text-yellow-600">{result.fat}g</div>
                <div className="text-xs text-muted-foreground">Fat</div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground italic border-t pt-2 mt-2">
              &ldquo;{result.analysis}&rdquo;
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

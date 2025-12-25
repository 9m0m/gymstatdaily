'use server'

import { GoogleGenerativeAI } from "@google/generative-ai"
import { GEMINI_CONFIG } from '@/config'
import type { FoodAnalysisResult } from '@/types'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function analyzeFood(foodDescription: string): Promise<FoodAnalysisResult | null> {
  if (!foodDescription) return null

  try {
    const model = genAI.getGenerativeModel({ model: GEMINI_CONFIG.MODEL })

    const prompt = `
      Bạn là một chuyên gia dinh dưỡng. Hãy phân tích món ăn sau: "${foodDescription}".
      
      Lưu ý:
      - Nếu người dùng cung cấp định lượng cụ thể (ví dụ: "100g", "1 bát", "2 quả"), hãy tính toán chính xác dựa trên định lượng đó.
      - Nếu không có định lượng, hãy ước tính cho 1 khẩu phần tiêu chuẩn.
      
      Hãy trả về kết quả dưới dạng JSON (không có markdown code block) với các trường sau:
      {
        "food_name": "Tên món ăn chuẩn hóa (kèm định lượng nếu có)",
        "calories": số_calo_ước_tính (number),
        "protein": số_gam_protein (number),
        "carbs": số_gam_carbs (number),
        "fat": số_gam_fat (number),
        "analysis": "Nhận xét ngắn gọn về dinh dưỡng của món này (dưới 30 từ)"
      }
      
      Nếu không xác định được món ăn, hãy trả về null.
    `

    const result = await model.generateContent(prompt)
    const response = result.response
    const text = response.text()
    
    // Clean up markdown if present
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim()
    
    return JSON.parse(jsonStr)
  } catch (error) {
    console.error("Error analyzing food:", error)
    return null
  }
}

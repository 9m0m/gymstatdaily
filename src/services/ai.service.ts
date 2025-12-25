import { GoogleGenerativeAI } from '@google/generative-ai'
import type { Workout, FoodAnalysisResult, UserGoal } from '@/types'
import { GEMINI_CONFIG } from '@/config'

export class AIService {
  private genAI: GoogleGenerativeAI
  private model: any

  constructor(apiKey?: string) {
    const key = apiKey || GEMINI_CONFIG.API_KEY
    if (!key) {
      console.warn('GEMINI_API_KEY not configured')
    }
    this.genAI = new GoogleGenerativeAI(key)
    this.model = this.genAI.getGenerativeModel({ model: GEMINI_CONFIG.MODEL })
  }

  /**
   * Generate workout summary using AI
   */
  async generateWorkoutSummary(
    userName: string,
    goal: UserGoal,
    workouts: Workout[],
    totalVolume: number,
    totalWorkouts: number
  ): Promise<string> {
    if (!GEMINI_CONFIG.API_KEY) {
      return 'Vui lòng cấu hình GEMINI_API_KEY để sử dụng tính năng này.'
    }

    try {
      const workoutLog = this.formatWorkoutLog(workouts)
      const prompt = this.buildWorkoutSummaryPrompt(
        userName,
        goal,
        totalWorkouts,
        totalVolume,
        workoutLog
      )

      const result = await this.model.generateContent(prompt)
      return result.response.text()
    } catch (error) {
      console.error('AI Workout Summary Error:', error)
      return 'Không thể tạo tổng kết lúc này. Vui lòng thử lại sau.'
    }
  }

  /**
   * Analyze food using AI
   */
  async analyzeFood(foodDescription: string): Promise<FoodAnalysisResult | null> {
    if (!foodDescription || !GEMINI_CONFIG.API_KEY) {
      return null
    }

    try {
      const prompt = this.buildFoodAnalysisPrompt(foodDescription)
      const result = await this.model.generateContent(prompt)
      const text = result.response.text()
      
      // Clean up markdown if present
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim()
      return JSON.parse(jsonStr)
    } catch (error) {
      console.error('AI Food Analysis Error:', error)
      return null
    }
  }

  /**
   * Format workouts for AI prompt
   */
  private formatWorkoutLog(workouts: Workout[]): string {
    return workouts
      .map(w => {
        const exercises = w.workout_sets
          ?.map(s => s.exercises?.name)
          .filter((v, i, a) => a.indexOf(v) === i)
          .join(', ')
        
        return `- ${new Date(w.start_time).toLocaleDateString()}: ${w.name} (${exercises || 'No exercises'})`
      })
      .join('\n')
  }

  /**
   * Build workout summary prompt
   */
  private buildWorkoutSummaryPrompt(
    userName: string,
    goal: UserGoal,
    totalWorkouts: number,
    totalVolume: number,
    workoutLog: string
  ): string {
    const goalText = goal === 'gain' ? 'Tăng cơ' : goal === 'lose' ? 'Giảm mỡ' : 'Duy trì sức khỏe'

    return `
Bạn là một Huấn luyện viên Thể hình Cá nhân (Personal Trainer) chuyên nghiệp, nhiệt tình và am hiểu khoa học thể thao.

**Thông tin học viên:**
- Tên: ${userName}
- Mục tiêu: ${goalText}

**Dữ liệu tập luyện 30 ngày qua:**
- Tổng số buổi tập: ${totalWorkouts}
- Tổng khối lượng tạ (Volume): ${totalVolume.toLocaleString()} kg
- Chi tiết các buổi tập:
${workoutLog}

**Yêu cầu:**
Hãy viết một đoạn nhận xét tổng kết tháng (khoảng 150-200 từ) cho học viên này.
1. **Phân tích:** Nhận xét về tần suất tập luyện và sự đa dạng bài tập.
2. **Khen ngợi:** Tìm ra điểm tích cực để động viên (ví dụ: sự chăm chỉ, khối lượng tạ ấn tượng).
3. **Lời khuyên:** Đưa ra 1-2 lời khuyên cụ thể để cải thiện trong tháng tới dựa trên mục tiêu của họ.
4. **Văn phong:** Thân thiện, dùng emoji, tạo động lực mạnh mẽ. Tiếng Việt tự nhiên.
    `.trim()
  }

  /**
   * Build food analysis prompt
   */
  private buildFoodAnalysisPrompt(foodDescription: string): string {
    return `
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
    `.trim()
  }
}

// Export singleton instance
export const aiService = new AIService()

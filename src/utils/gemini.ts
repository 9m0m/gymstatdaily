import { GoogleGenerativeAI } from "@google/generative-ai"
import type { Workout } from '@/types'
import { GEMINI_CONFIG } from '@/config'

const apiKey = process.env.GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(apiKey || "")

export async function generateWorkoutSummary(
  userName: string,
  goal: string,
  workouts: Workout[],
  totalVolume: number,
  totalWorkouts: number
) {
  if (!apiKey) {
    return "Vui lòng cấu hình GEMINI_API_KEY để sử dụng tính năng này."
  }

  // Use config constant
  const model = genAI.getGenerativeModel({ model: GEMINI_CONFIG.MODEL })

  // Prepare workout data for the prompt (simplify to save tokens/noise)
  const workoutLog = workouts.map(w => {
    const exercises = (w.workout_sets || [])
      .map(s => s.exercises?.name)
      .filter((v, i, a) => v && a.indexOf(v) === i)
    return `- ${new Date(w.start_time).toLocaleDateString()}: ${w.name} (${exercises.join(', ')})`;
  }).join('\n');

  const prompt = `
    Bạn là một Huấn luyện viên Thể hình Cá nhân (Personal Trainer) chuyên nghiệp, nhiệt tình và am hiểu khoa học thể thao.
    
    **Thông tin học viên:**
    - Tên: ${userName}
    - Mục tiêu: ${goal === 'gain' ? 'Tăng cơ' : goal === 'lose' ? 'Giảm mỡ' : 'Duy trì sức khỏe'}
    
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
    
    Không cần chào hỏi rườm rà, hãy đi thẳng vào nội dung nhận xét.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Hệ thống AI đang bận, vui lòng thử lại sau.";
  }
}

# Project Plan: GymStatDaily (Hevy Clone + AI Nutrition)

## 1. Project Overview
Xây dựng ứng dụng web theo dõi tập luyện (Workout Tracker) và dinh dưỡng (Nutrition Tracker) tối ưu cho thiết bị di động (Mobile-first/PWA).
- **Mô hình:** Tương tự Hevy (Tạo Routine -> Start Workout -> Log Set/Rep).
- **Điểm nhấn:** Tích hợp AI (Gemini) để tính Calories từ mô tả món ăn và phân tích tiến độ tập luyện.
- **Deploy:** Vercel.

## 2. Tech Stack & Architecture
- **Framework:** Next.js 16 (App Router, Server Actions).
- **Language:** TypeScript.
- **Styling:** Tailwind CSS + Shadcn/UI (cho các component đẹp, chuẩn mobile).
- **Database & Auth:** **Supabase**.
    - *Lý do chọn Supabase thay vì Vercel Postgres:*
        1.  **Free Tier tốt hơn:** Supabase cho 500MB database, không giới hạn compute hours (Vercel Postgres có giới hạn giờ chạy).
        2.  **All-in-one:** Có sẵn Authentication (Đăng ký/Đăng nhập/User Management) cực mạnh, không cần setup NextAuth phức tạp.
        3.  **Realtime:** Hỗ trợ tốt nếu sau này muốn làm tính năng "Live Workout" với bạn bè.
- **State Management:** Zustand (Quản lý trạng thái buổi tập đang diễn ra - Active Workout).
- **AI:** Google Gemini API (Free tier hiện tại cho phép request khá thoải mái cho cá nhân).

## 3. Database Schema (Supabase PostgreSQL)

### Tables:
1.  **`profiles`**:
    - `id` (uuid, PK, link to auth.users)
    - `username` (text, unique)
    - `full_name` (text)
    - `height` (float)
    - `weight` (float)
    - `tdee` (int)
    - `bmr` (int)

2.  **`exercises`** (Danh sách bài tập Global):
    - `id` (uuid, PK)
    - `name` (text)
    - `muscle_group` (text - Chest, Back, Legs...)
    - `equipment` (text - Barbell, Dumbbell...)

3.  **`routines`** (Lịch tập mẫu - Ví dụ: "Push Day"):
    - `id` (uuid, PK)
    - `user_id` (uuid, FK)
    - `name` (text)
    - `created_at` (timestamp)

4.  **`routine_exercises`** (Bài tập trong lịch mẫu):
    - `id` (uuid, PK)
    - `routine_id` (uuid, FK)
    - `exercise_id` (uuid, FK)
    - `order_index` (int)

5.  **`workouts`** (Buổi tập thực tế - History):
    - `id` (uuid, PK)
    - `user_id` (uuid, FK)
    - `routine_id` (uuid, FK - nullable, nếu tập tự do)
    - `name` (text)
    - `start_time` (timestamp)
    - `end_time` (timestamp)
    - `status` (enum: 'in_progress', 'completed')

6.  **`workout_sets`** (Chi tiết Set/Rep):
    - `id` (uuid, PK)
    - `workout_id` (uuid, FK)
    - `exercise_id` (uuid, FK)
    - `set_number` (int)
    - `weight` (float)
    - `reps` (int)
    - `rpe` (float - optional)

7.  **`nutrition_logs`** (Nhật ký ăn uống):
    - `id` (uuid, PK)
    - `user_id` (uuid, FK)
    - `date` (date)
    - `food_description` (text - "100g ức gà")
    - `calories` (int - AI calculated)
    - `protein` (float - AI calculated)
    - `carbs` (float - AI calculated)
    - `fat` (float - AI calculated)

## 4. Implementation Phases

### Phase 1: Setup & Configuration
- Khởi tạo Next.js 16 project.
- Cài đặt Tailwind CSS, Shadcn/UI.
- Setup Supabase Project (Tạo project trên dashboard.supabase.com).
- Cấu hình Environment Variables (`.env.local`) cho Supabase và Gemini API.

### Phase 2: Authentication & User Profile
- Tạo trang Login / Register.
- Xử lý logic check `username` unique (Supabase hỗ trợ tốt).
- Tạo bảng `profiles` tự động khi user đăng ký (dùng Supabase Triggers).
- Trang Profile: Nhập chiều cao, cân nặng -> Tính TDEE/BMR (Option 3).

### Phase 3: Core Data & Routines (Hevy Style)
- Seed data (tạo dữ liệu mẫu) cho bảng `exercises` (khoảng 50 bài tập cơ bản).
- Chức năng CRUD (Tạo/Xem/Sửa/Xóa) cho `routines`.
- Giao diện chọn bài tập từ danh sách có sẵn.

### Phase 4: The "Active Workout" (Core Feature)
- **Logic phức tạp nhất:**
    - Bắt đầu workout từ Routine hoặc Trống.
    - Giao diện nhập liệu: Thêm Set, nhập kg/reps, tick hoàn thành set.
    - Đồng hồ bấm giờ (Rest timer).
    - Lưu workout vào database (`workouts` và `workout_sets`).
- Sử dụng `Zustand` để lưu trạng thái workout phòng khi user reload trang không bị mất dữ liệu đang tập.

### Phase 5: Nutrition & AI Integration
- Giao diện nhập món ăn (Text area).
- **Integration:** Gửi text sang Gemini API -> Nhận về JSON {calories, macros} -> Hiển thị cho user xác nhận -> Lưu vào `nutrition_logs`.
- Dashboard dinh dưỡng: Hiển thị Calories đã ăn vs TDEE.

### Phase 6: Analytics & AI Insights
- Biểu đồ Volume tập luyện theo tuần.
- **AI Analysis:**
    - Button "Analyze Progress".
    - Fetch dữ liệu workout tuần này vs tuần trước.
    - Gửi prompt sang Gemini: "So sánh 2 tuần này và đưa ra nhận xét".
    - Hiển thị lời khuyên.

## 5. Next Steps
1.  Xác nhận Plan này.
2.  Thực hiện Phase 1: Init Project & Setup Supabase.

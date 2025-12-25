export const ERROR_MESSAGES = {
  AUTH_REQUIRED: 'Vui lòng đăng nhập để tiếp tục',
  WORKOUT_CREATE_FAILED: 'Không thể tạo buổi tập',
  WORKOUT_FINISH_FAILED: 'Không thể hoàn thành buổi tập',
  WORKOUT_NOT_FOUND: 'Không tìm thấy buổi tập',
  SET_CREATE_FAILED: 'Không thể thêm hiệp tập',
  SET_UPDATE_FAILED: 'Không thể cập nhật hiệp tập',
  SET_DELETE_FAILED: 'Không thể xóa hiệp tập',
  EXERCISE_NOT_FOUND: 'Không tìm thấy bài tập',
  ROUTINE_CREATE_FAILED: 'Không thể tạo lịch tập',
  ROUTINE_NOT_FOUND: 'Không tìm thấy lịch tập',
  PROFILE_UPDATE_FAILED: 'Không thể cập nhật hồ sơ',
  NUTRITION_LOG_FAILED: 'Không thể lưu nhật ký dinh dưỡng',
  NETWORK_ERROR: 'Lỗi kết nối, vui lòng thử lại',
  UNKNOWN_ERROR: 'Đã xảy ra lỗi, vui lòng thử lại'
} as const

export const SUCCESS_MESSAGES = {
  WORKOUT_CREATED: 'Đã tạo buổi tập thành công',
  WORKOUT_COMPLETED: 'Hoàn thành buổi tập! 🎉',
  SET_ADDED: 'Đã thêm hiệp tập',
  SET_UPDATED: 'Đã cập nhật hiệp tập',
  SET_DELETED: 'Đã xóa hiệp tập',
  ROUTINE_CREATED: 'Đã tạo lịch tập thành công',
  PROFILE_UPDATED: 'Đã cập nhật hồ sơ',
  NUTRITION_LOGGED: 'Đã lưu nhật ký dinh dưỡng'
} as const

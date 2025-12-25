export const MACRO_RATIOS = {
  GAIN: { protein: 0.3, carbs: 0.5, fat: 0.2 },
  LOSE: { protein: 0.4, carbs: 0.3, fat: 0.3 },
  MAINTAIN: { protein: 0.3, carbs: 0.4, fat: 0.3 }
} as const

export const CALORIE_PER_GRAM = {
  PROTEIN: 4,
  CARBS: 4,
  FAT: 9
} as const

export const FOOD_SEARCH_LIMIT = 20

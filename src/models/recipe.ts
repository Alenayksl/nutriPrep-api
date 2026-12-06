export interface RecipeInput {
  title: string;
  description?: string;
  ingredients: string[];
  instructions: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  // imageUrl is not accepted here: images are set with PUT /recipes/:id/image.
  isPublic?: boolean;
  isSystem?: boolean;
  categoryId: number;
  authorId?: number;
}

export interface RecipeVisibilityInput {
  isPublic: boolean;
}

export const RECIPE_SORTS = ["newest", "popular"] as const;
export type RecipeSort = (typeof RECIPE_SORTS)[number];

export interface RecipeFilters {
  page: number;
  limit: number;
  sort: RecipeSort;
  categoryId?: number;
  system?: boolean;
  minCalories?: number;
  maxCalories?: number;
  minProtein?: number;
  maxProtein?: number;
  minCarbs?: number;
  maxCarbs?: number;
  minFat?: number;
  maxFat?: number;
}

export type NutritionFilters = Omit<RecipeFilters, "page" | "limit" | "sort" | "categoryId" | "system">;

// Named nutrition filters; computed from stored macros, so they never go out of sync.
export const RECIPE_PRESETS = {
  "high-protein": { description: "Protein of at least 25 g", filters: { minProtein: 25 } },
  "high-carb": { description: "Carbs of at least 50 g", filters: { minCarbs: 50 } },
  "low-calorie": { description: "At most 400 calories", filters: { maxCalories: 400 } },
  "low-fat": { description: "Fat of at most 10 g", filters: { maxFat: 10 } },
} satisfies Record<string, { description: string; filters: NutritionFilters }>;

export type RecipePreset = keyof typeof RECIPE_PRESETS;

export type RecipeDifficulty = 'Fácil' | 'Media' | 'Difícil';

export interface Ingredient {
  name: string;
  amount: string;
  unit: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  accentColor: string;
  isSystem: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  difficulty: RecipeDifficulty;
  prepTimeMinutes: number;
  servings: number;
  imageUrl: string;
  imageMediaId?: string;
  ingredients: Ingredient[];
  steps: string[];
  authorId: string;
  authorName: string;
  isFeatured: boolean;
  isPopular: boolean;
  isSeed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecipeFilter {
  search: string;
  categoryId: string;
  difficulty: string;
  maxTime: number | null;
}

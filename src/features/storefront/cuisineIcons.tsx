import { CakeSlice, Coffee, CookingPot, Flame, Pizza, Sandwich, Soup, Utensils, type LucideIcon } from 'lucide-react'

export const CUISINE_ICON: Record<string, LucideIcon> = {
  desi: CookingPot,
  biryani: Soup,
  bbq: Flame,
  'fast-food': Sandwich,
  pizza: Pizza,
  chinese: Utensils,
  'chai-cafe': Coffee,
  desserts: CakeSlice,
}

export const cuisineIcon = (slug: string): LucideIcon => CUISINE_ICON[slug] ?? Utensils

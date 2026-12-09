import { AlertTriangle, Lightbulb, Palette, Sparkles } from 'lucide-react'
import { createStore } from '@/lib/store'

/**
 * Feedback from customers, restaurant owners and riders, read by the admin team.
 * UI phase: kept in localStorage (qz.feedback). The backend phase swaps these helpers for
 * POST /api/feedback (submit) and GET/PATCH /api/admin/feedback (inbox), keeping the same shape.
 */

export type FeedbackRole = 'customer' | 'restaurant' | 'rider'
export type FeedbackCategory = 'problem' | 'idea' | 'design' | 'other'
export type FeedbackStatus = 'new' | 'seen' | 'resolved'

export interface FeedbackEntry {
  id: string
  role: FeedbackRole
  author: string
  email?: string
  rating: number
  category: FeedbackCategory
  message: string
  /** Page or app screen it was sent from. */
  source: string
  status: FeedbackStatus
  created_at: string
}

export const CATEGORY_ICON: Record<FeedbackCategory, typeof Lightbulb> = {
  problem: AlertTriangle,
  idea: Lightbulb,
  design: Palette,
  other: Sparkles,
}

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString()

// Sample entries so the admin inbox is not empty in the demo. Rider feedback arrives from the
// QZ Rider mobile app once the backend connects it; until then these stand in for it.
const SEED: FeedbackEntry[] = [
  { id: 'seed-1', role: 'rider', author: 'Usman Tariq', rating: 3, category: 'problem', message: 'The map sometimes shows the old pickup point after the restaurant changes its address. Took a wrong turn twice today.', source: 'QZ Rider app · Delivery', status: 'new', created_at: ago(35) },
  { id: 'seed-2', role: 'customer', author: 'Sana Khan', email: 'sana@quickzaika.pk', rating: 5, category: 'idea', message: 'Love the live tracking. Please add an option to schedule an order for later in the day.', source: '/orders', status: 'new', created_at: ago(140) },
  { id: 'seed-3', role: 'restaurant', author: 'Kamran Butt', email: 'partner1@quickzaika.pk', rating: 4, category: 'design', message: 'Orders board is great on the laptop, but on the kitchen tablet the buttons are a bit small.', source: '/restaurant/orders', status: 'seen', created_at: ago(60 * 26) },
  { id: 'seed-4', role: 'rider', author: 'Hamza Ali', rating: 4, category: 'idea', message: 'Show the weekly bonus target on the home screen so we can see how many trips are left.', source: 'QZ Rider app · Earnings', status: 'resolved', created_at: ago(60 * 50) },
]

export const feedbackStore = createStore<FeedbackEntry[]>('qz.feedback', SEED)

export function submitFeedback(entry: Omit<FeedbackEntry, 'id' | 'status' | 'created_at'>) {
  feedbackStore.set((list) => [{ ...entry, id: crypto.randomUUID(), status: 'new', created_at: new Date().toISOString() }, ...list])
}

export function setFeedbackStatus(id: string, status: FeedbackStatus) {
  feedbackStore.set((list) => list.map((f) => (f.id === id ? { ...f, status } : f)))
}

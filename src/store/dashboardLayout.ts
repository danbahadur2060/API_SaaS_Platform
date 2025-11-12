import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type WidgetId =
  | 'stats'
  | 'recentProjects'
  | 'plan'
  | 'quickActions'
  | 'onboarding'
  | 'usage'

export interface DashboardLayoutState {
  order: WidgetId[]
  hidden: Record<WidgetId, boolean>
  compact: boolean
  setOrder: (order: WidgetId[]) => void
  toggleHidden: (id: WidgetId) => void
  showWidget: (id: WidgetId) => void
  hideWidget: (id: WidgetId) => void
  toggleCompact: () => void
  reset: () => void
}

const DEFAULT_ORDER: WidgetId[] = ['onboarding', 'stats', 'usage', 'recentProjects', 'plan', 'quickActions']
const DEFAULT_HIDDEN: Record<WidgetId, boolean> = {
  onboarding: false,
  stats: false,
  usage: false,
  recentProjects: false,
  plan: false,
  quickActions: false,
}

export const useDashboardLayout = create<DashboardLayoutState>()(
  persist(
    (set, get) => ({
      order: DEFAULT_ORDER,
      hidden: DEFAULT_HIDDEN,
      compact: false,
      setOrder: (order) => set({ order }),
      toggleHidden: (id) => set({ hidden: { ...get().hidden, [id]: !get().hidden[id] } }),
      showWidget: (id) => set({ hidden: { ...get().hidden, [id]: false } }),
      hideWidget: (id) => set({ hidden: { ...get().hidden, [id]: true } }),
      toggleCompact: () => set({ compact: !get().compact }),
      reset: () => set({ order: DEFAULT_ORDER, hidden: DEFAULT_HIDDEN, compact: false }),
    }),
    { name: 'dashboard-layout-v1' }
  )
)

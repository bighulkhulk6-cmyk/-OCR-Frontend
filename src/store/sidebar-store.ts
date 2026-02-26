// ===========================================
// Sidebar Store (Zustand)
// ===========================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SidebarState {
    isOpen: boolean;
    isCollapsed: boolean;
    activeItemId: string | null;
    expandedGroups: string[];
}

interface SidebarActions {
    toggle: () => void;
    open: () => void;
    close: () => void;
    setCollapsed: (collapsed: boolean) => void;
    toggleCollapse: () => void;
    setActiveItem: (id: string | null) => void;
    toggleGroup: (groupId: string) => void;
    expandGroup: (groupId: string) => void;
    collapseGroup: (groupId: string) => void;
}

type SidebarStore = SidebarState & SidebarActions;

export const useSidebarStore = create<SidebarStore>()(
    persist(
        (set, get) => ({
            isOpen: true,
            isCollapsed: false,
            activeItemId: null,
            expandedGroups: [],

            toggle: () => set((state) => ({ isOpen: !state.isOpen })),
            open: () => set({ isOpen: true }),
            close: () => set({ isOpen: false }),
            setCollapsed: (isCollapsed) => set({ isCollapsed }),
            toggleCollapse: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
            setActiveItem: (activeItemId) => set({ activeItemId }),

            toggleGroup: (groupId) => {
                const { expandedGroups } = get();
                const isExpanded = expandedGroups.includes(groupId);
                set({
                    expandedGroups: isExpanded
                        ? expandedGroups.filter((id) => id !== groupId)
                        : [...expandedGroups, groupId],
                });
            },

            expandGroup: (groupId) => {
                const { expandedGroups } = get();
                if (!expandedGroups.includes(groupId)) {
                    set({ expandedGroups: [...expandedGroups, groupId] });
                }
            },

            collapseGroup: (groupId) => {
                set((state) => ({
                    expandedGroups: state.expandedGroups.filter((id) => id !== groupId),
                }));
            },
        }),
        {
            name: 'sidebar_state',
            partialize: (state) => ({
                isCollapsed: state.isCollapsed,
                expandedGroups: state.expandedGroups,
            }),
        }
    )
);

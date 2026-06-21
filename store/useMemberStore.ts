import { create } from "zustand"
import { Member } from "../types/member"

// ─── Store Shape ──────────────────────────────────────────────────────────────
// This interface defines everything the store holds and every action it can do.

interface MemberStore {

  // ── State ──────────────────────────────────────────────────────────────────

  selectedMemberId: string | null
  // The ID of the member currently selected on the map or in the list.
  // null means no member is selected.

  searchQuery: string
  // The current text typed in the search bar.
  // Components use this to filter the member list.

  selectedDepartment: string
  // The currently selected department filter.
  // Empty string means "show all departments".

  selectedStatus: string
  // The currently selected status filter (pending / active / inactive).
  // Empty string means "show all statuses".

  mapZoomLevel: number
  // The current zoom level of the Google Map.
  // 12 is a good default for a city-level view.

  isSidebarOpen: boolean
  // Controls whether the member detail sidebar is visible on mobile.

  // ── Actions ────────────────────────────────────────────────────────────────

  setSelectedMemberId: (id: string | null) => void
  // Call this when a user clicks a member on the map or in the list.

  setSearchQuery: (query: string) => void
  // Call this when a user types in the search bar.

  setSelectedDepartment: (department: string) => void
  // Call this when a user picks a department from the filter dropdown.

  setSelectedStatus: (status: string) => void
  // Call this when a user picks a status from the filter dropdown.

  setMapZoomLevel: (zoom: number) => void
  // Call this when the map zoom changes.

  toggleSidebar: () => void
  // Call this to open or close the sidebar on mobile.

  closeSidebar: () => void
  // Call this to explicitly close the sidebar.

  resetFilters: () => void
  // Call this to clear all filters and search at once.
}

// ─── Create the Store ─────────────────────────────────────────────────────────
// "create" from Zustand builds the store.
// "set" is a function that updates the state — similar to useState's setter.

export const useMemberStore = create<MemberStore>((set) => ({

  // ── Initial State ──────────────────────────────────────────────────────────
  selectedMemberId: null,
  searchQuery: "",
  selectedDepartment: "",
  selectedStatus: "",
  mapZoomLevel: 12,
  isSidebarOpen: false,

  // ── Action Implementations ─────────────────────────────────────────────────

  setSelectedMemberId: (id) =>
    set({ selectedMemberId: id }),
  // Updates selectedMemberId. When a user clicks "John" on the map,
  // this is called with John's ID, and the sidebar shows John's details.

  setSearchQuery: (query) =>
    set({ searchQuery: query }),
  // Updates searchQuery as the user types.
  // The MemberList component filters itself based on this value.

  setSelectedDepartment: (department) =>
    set({ selectedDepartment: department }),
  // Updates the department filter.

  setSelectedStatus: (status) =>
    set({ selectedStatus: status }),
  // Updates the status filter.

  setMapZoomLevel: (zoom) =>
    set({ mapZoomLevel: zoom }),
  // Updates the zoom level when the user zooms in or out on the map.

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  // Flips the sidebar between open and closed.
  // "state" here is the current state before the update.

  closeSidebar: () =>
    set({ isSidebarOpen: false }),
  // Always closes the sidebar — used when a user clicks outside it.

  resetFilters: () =>
    set({
      searchQuery: "",
      selectedDepartment: "",
      selectedStatus: "",
      selectedMemberId: null,
    }),
  // Resets everything back to default — used on a "Clear Filters" button.
}))
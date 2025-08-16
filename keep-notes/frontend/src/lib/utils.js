import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Color utilities for note cards
export const noteColors = [
  "bg-card border-border", // Default
  "note-card-yellow",
  "note-card-orange", 
  "note-card-red",
  "note-card-purple",
  "note-card-blue",
  "note-card-teal",
  "note-card-green",
  "note-card-pink",
]

export function getNoteCardColor(noteId) {
  if (!noteId) return noteColors[0]
  const colorIndex = noteId.slice(-1).charCodeAt(0) % noteColors.length
  return noteColors[colorIndex]
}

// Format date utility
export function formatDate(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = now - date
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } else if (diffDays === 1) {
    return 'Yesterday'
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else {
    return date.toLocaleDateString()
  }
}

// Keyboard shortcut utility
export function handleKeyboardShortcut(event, shortcuts) {
  const key = event.key.toLowerCase()
  const isCtrl = event.ctrlKey || event.metaKey
  const isShift = event.shiftKey
  const isAlt = event.altKey
  
  for (const shortcut of shortcuts) {
    if (
      shortcut.key === key &&
      shortcut.ctrl === isCtrl &&
      shortcut.shift === isShift &&
      shortcut.alt === isAlt
    ) {
      event.preventDefault()
      shortcut.action()
      break
    }
  }
}

// Animation utilities
export const animations = {
  fadeIn: "animate-fade-in",
  slideUp: "animate-slide-up", 
  scaleIn: "animate-scale-in",
}

// Loading state utility
export function createLoadingState(initialState = false) {
  return {
    loading: initialState,
    setLoading: (loading) => ({ loading }),
    withLoading: async (asyncFn) => {
      try {
        return { loading: true }
        const result = await asyncFn()
        return { loading: false, ...result }
      } catch (error) {
        return { loading: false, error }
      }
    }
  }
}
/**
 * Constants used throughout the application
 */

/**
 * Visual indentation per depth level (in pixels)
 */
export const INDENT_PER_LEVEL = 20;

/**
 * Minimum distance to drag before activating drag operation (in pixels)
 */
export const DRAG_ACTIVATION_DISTANCE = 8;

/**
 * Opacity values for different drag states
 */
export const OPACITY = {
  DRAGGING: 0.5,
  DIMMED: 0.4,
  NORMAL: 1,
} as const;

/**
 * Icons for different item types
 */
export const ICONS = {
  EXPAND: '▶',
  COLLAPSE: '▼',
  QUESTION: '💬',
  SUBSECTION: '📄',
} as const;

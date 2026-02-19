/**
 * Type definitions for the nested sortable tree structure
 */

/**
 * Represents the type of item in the tree hierarchy
 * - section: Root level items (can contain subsections and questions)
 * - subsection: Second level items (can only be inside sections, can contain questions)
 * - question: Leaf items (can be inside sections or subsections)
 */
export type ItemType = 'section' | 'subsection' | 'question';

/**
 * Represents a single item in the tree structure
 */
export interface TreeItem {
  /** Unique identifier for the item */
  id: string;
  /** Display content/text for the item */
  content: string;
  /** Type of the item in the hierarchy */
  type: ItemType;
  /** Optional child items (for sections and subsections) */
  children?: TreeItem[];
}

/**
 * Props for drag and drop event handlers
 */
export interface DragHandlers {
  onDragStart: (itemId: string) => void;
  onDragOver: (activeId: string, overId: string) => void;
  onDragEnd: (activeId: string, overId: string | null) => void;
}

/**
 * State for tracking drag and drop operations
 */
export interface DragState {
  /** ID of the item currently being dragged */
  activeId: string | null;
  /** ID of the container that will receive the dropped item */
  dropTargetId: string | null;
}

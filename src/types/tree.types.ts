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
 * Question types supported in the system
 */
export type QuestionType =
  | 'LONG_ANSWER'
  | 'LINEAR_SCALE'
  | 'SHORT_ANSWER'
  | 'MULTIPLE_CHOICE';

/**
 * Represents a question item
 */
export interface Question {
  id: number;
  displayId: string;
  question: string;
  type: QuestionType;
  optional: boolean;
  comments?: boolean;
  max?: number;
  min?: number;
  isSelected: boolean;
}

/**
 * Represents a subsection
 */
export interface SubSection {
  id: number;
  displayId: string;
  name: string;
  description: string;
  questions: Question[];
  isSelected: boolean;
}

/**
 * Represents a section
 */
export interface Section {
  id: number;
  displayId: number;
  name: string;
  description: string;
  isSelected: boolean;
  questions: Question[];
  subSections: SubSection[];
}

/**
 * Represents a single item in the tree structure (for drag-drop)
 */
export interface TreeItem {
  /** Unique identifier for the item (string for dnd-kit) */
  id: string;
  /** Display ID shown to user */
  displayId: string | number;
  /** Display content/text for the item */
  content: string;
  /** Type of the item in the hierarchy */
  type: ItemType;
  /** Description for sections and subsections */
  description?: string;
  /** Selection state */
  isSelected: boolean;
  /** Question-specific data */
  questionData?: Question;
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

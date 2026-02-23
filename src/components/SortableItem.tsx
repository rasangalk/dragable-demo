/**
 * SortableItem Component
 * Represents a single draggable item in the tree
 */

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { TreeItem } from '../types/tree.types';
import { countQuestions } from '../utils/treeUtils';
import { canHaveChildren } from '../utils/validationUtils';
import { INDENT_PER_LEVEL, OPACITY, ICONS } from '../constants/treeConstants';
import { SortableTree } from './SortableTree';

interface SortableItemProps {
  /** The tree item to render */
  item: TreeItem;
  /** Callback when item is expanded/collapsed */
  onToggle: (id: string) => void;
  /** Set of IDs for expanded items */
  expanded: Set<string>;
  /** Current depth in the tree (0 for root) */
  depth: number;
  /** ID of the current drop target for visual feedback */
  dropTargetId: string | null;
  /** Whether any item is currently being dragged */
  isDragging: boolean;
}

/**
 * Gets the appropriate icon for an item based on its type and state
 */
function getItemIcon(item: TreeItem, isExpanded: boolean): string {
  if (item.type === 'section' || item.type === 'subsection') {
    return isExpanded ? ICONS.COLLAPSE : ICONS.EXPAND;
  }
  return ICONS.QUESTION;
}

/**
 * Gets the display icon shown next to the item content
 */
function getDisplayIcon(item: TreeItem): string {
  return item.type === 'subsection' ? `${ICONS.SUBSECTION} ` : '';
}

/**
 * Gets the question count badge text for subsections
 */
function getQuestionCountText(item: TreeItem): string {
  if (item.type === 'subsection' && item.children) {
    const count = countQuestions(item);
    return count > 0 ? `${count}q` : '';
  }
  return '';
}

/**
 * Formats the item content with displayId
 */
function getFormattedContent(item: TreeItem): string {
  if (item.type === 'section') {
    return `${item.displayId}. ${item.content}`;
  }
  if (item.type === 'subsection') {
    return item.content;
  }
  // For questions, show displayId prefix
  return item.content;
}

/**
 * Gets badge text for question type
 */
function getQuestionTypeBadge(item: TreeItem): string {
  if (item.type === 'question' && item.questionData) {
    const typeLabels: Record<string, string> = {
      LONG_ANSWER: 'Long',
      SHORT_ANSWER: 'Short',
      LINEAR_SCALE: 'Scale',
      MULTIPLE_CHOICE: 'Choice',
    };
    return typeLabels[item.questionData.type] || '';
  }
  return '';
}

export function SortableItem({
  item,
  onToggle,
  expanded,
  depth,
  dropTargetId,
  isDragging: isAnyDragging,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  // Visual feedback calculations
  const isDropTarget = dropTargetId === item.id;
  const shouldDim = isAnyDragging && !isDropTarget && !isDragging;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging
      ? OPACITY.DRAGGING
      : shouldDim
        ? OPACITY.DIMMED
        : OPACITY.NORMAL,
  };

  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expanded.has(item.id);
  const canExpand = canHaveChildren(item);
  const icon = getItemIcon(item, isExpanded);
  const displayIcon = getDisplayIcon(item);
  const questionCount = getQuestionCountText(item);
  const formattedContent = getFormattedContent(item);
  const questionTypeBadge = getQuestionTypeBadge(item);

  const handleExpandClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggle(item.id);
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={`tree-item tree-item-${item.type} ${
          isDropTarget ? 'drop-target' : ''
        } ${item.isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${depth * INDENT_PER_LEVEL}px` }}
        {...attributes}
        {...listeners}
      >
        {/* Expand/Collapse button for containers */}
        {canExpand && (
          <button className='expand-button' onClick={handleExpandClick}>
            {icon}
          </button>
        )}

        {/* Icon for non-expandable items */}
        {!canExpand && <span className='item-icon'>{icon}</span>}

        {/* Display icon (e.g., document icon for subsections) */}
        {displayIcon && <span className='display-icon'>{displayIcon}</span>}

        {/* Display ID badge for questions */}
        {item.type === 'question' && item.displayId && (
          <span className='display-id'>{item.displayId}</span>
        )}

        {/* Item content */}
        <span className='item-content'>{formattedContent}</span>

        {/* Question type badge */}
        {questionTypeBadge && (
          <span className='question-type-badge'>{questionTypeBadge}</span>
        )}

        {/* Optional badge */}
        {item.type === 'question' && item.questionData?.optional && (
          <span className='optional-badge'>Optional</span>
        )}

        {/* Question count badge for subsections */}
        {questionCount && (
          <span className='question-count'>{questionCount}</span>
        )}
      </div>

      {/* Render children if item is expanded */}
      {hasChildren && isExpanded && (
        <div className='tree-children'>
          <SortableTree
            items={item.children!}
            onToggle={onToggle}
            expanded={expanded}
            depth={depth + 1}
            dropTargetId={dropTargetId}
            isDragging={isAnyDragging}
          />
        </div>
      )}
    </div>
  );
}

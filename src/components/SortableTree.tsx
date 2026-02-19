/**
 * SortableTree Component
 * Renders a sortable list of tree items
 */

import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { TreeItem } from '../types/tree.types';
import { SortableItem } from './SortableItem';

interface SortableTreeProps {
  /** Array of tree items to render */
  items: TreeItem[];
  /** Callback when an item is expanded/collapsed */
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
 * Renders a sortable tree of items using dnd-kit
 */
export function SortableTree({
  items,
  onToggle,
  expanded,
  depth,
  dropTargetId,
  isDragging,
}: SortableTreeProps) {
  return (
    <SortableContext
      items={items.map((item) => item.id)}
      strategy={verticalListSortingStrategy}
    >
      {items.map((item) => (
        <SortableItem
          key={item.id}
          item={item}
          onToggle={onToggle}
          expanded={expanded}
          depth={depth}
          dropTargetId={dropTargetId}
          isDragging={isDragging}
        />
      ))}
    </SortableContext>
  );
}

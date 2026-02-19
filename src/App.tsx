import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './App.css';

// Types
export type ItemType = 'section' | 'subsection' | 'question';

export interface TreeItem {
  id: string;
  content: string;
  type: ItemType;
  children?: TreeItem[];
}

// Validate if a drop is allowed based on item types
function isValidDrop(
  activeItem: TreeItem,
  overParent: TreeItem | null,
): boolean {
  // Sections can only be at root (depth 0)
  if (activeItem.type === 'section') {
    return overParent === null;
  }

  // Subsections can only be inside sections (depth 1)
  if (activeItem.type === 'subsection') {
    return overParent !== null && overParent.type === 'section';
  }

  // Questions can be inside sections (depth 1) or subsections (depth 2)
  if (activeItem.type === 'question') {
    if (overParent === null) return false; // Questions can't be at root
    return overParent.type === 'section' || overParent.type === 'subsection';
  }

  return false;
}

// Helper functions
function findItemDeep(items: TreeItem[], itemId: string): TreeItem | undefined {
  for (const item of items) {
    if (item.id === itemId) {
      return item;
    }
    if (item.children) {
      const found = findItemDeep(item.children, itemId);
      if (found) return found;
    }
  }
  return undefined;
}

function removeItemDeep(items: TreeItem[], itemId: string): TreeItem[] {
  return items
    .filter((item) => item.id !== itemId)
    .map((item) => ({
      ...item,
      children: item.children ? removeItemDeep(item.children, itemId) : [],
    }));
}

function findParentItem(items: TreeItem[], childId: string): TreeItem | null {
  for (const item of items) {
    if (item.children?.some((child) => child.id === childId)) {
      return item;
    }
    if (item.children) {
      const found = findParentItem(item.children, childId);
      if (found) return found;
    }
  }
  return null;
}

// Sortable Item Component
interface SortableItemProps {
  item: TreeItem;
  onToggle: (id: string) => void;
  expanded: Set<string>;
  depth: number;
  dropTargetId: string | null;
  isDragging: boolean;
}

function SortableItem({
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

  const isDropTarget = dropTargetId === item.id;
  const shouldDim = isAnyDragging && !isDropTarget && !isDragging;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : shouldDim ? 0.4 : 1,
  };

  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expanded.has(item.id);
  const canExpand = item.type === 'section' || item.type === 'subsection';

  // Get icon based on type
  const getIcon = () => {
    if (item.type === 'section') {
      return isExpanded ? '▼' : '▶';
    }
    if (item.type === 'subsection') {
      return isExpanded ? '▼' : '▶';
    }
    // Questions show a comment icon
    return '💬';
  };

  // Get secondary icon for display (shown alongside the expand button)
  const getDisplayIcon = () => {
    if (item.type === 'subsection') {
      return '📄 ';
    }
    return '';
  };

  // Get question count for subsections
  const getQuestionCount = () => {
    if (item.type === 'subsection' && item.children) {
      const count = item.children.filter(
        (child) => child.type === 'question',
      ).length;
      return count > 0 ? `${count}q` : '';
    }
    return '';
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={`tree-item tree-item-${item.type} ${
          isDropTarget ? 'drop-target' : ''
        }`}
        style={{ paddingLeft: `${depth * 20}px` }}
        {...attributes}
        {...listeners}
      >
        {canExpand && (
          <button
            className='expand-button'
            onClick={(e) => {
              e.stopPropagation();
              onToggle(item.id);
            }}
          >
            {getIcon()}
          </button>
        )}
        {!canExpand && <span className='item-icon'>{getIcon()}</span>}
        {getDisplayIcon() && (
          <span className='display-icon'>{getDisplayIcon()}</span>
        )}
        <span className='item-content'>{item.content}</span>
        {getQuestionCount() && (
          <span className='question-count'>{getQuestionCount()}</span>
        )}
      </div>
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

// Sortable Tree Component
interface SortableTreeProps {
  items: TreeItem[];
  onToggle: (id: string) => void;
  expanded: Set<string>;
  depth: number;
  dropTargetId: string | null;
  isDragging: boolean;
}

function SortableTree({
  items,
  onToggle,
  expanded,
  depth,
  dropTargetId,
  isDragging,
}: SortableTreeProps) {
  return (
    <SortableContext
      items={items.map((i) => i.id)}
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

// Main App Component
function App() {
  // Initial data structure matching the design:
  // - Sections (root level, expandable)
  // - Subsections (inside sections, expandable)
  // - Questions (inside sections or subsections, not expandable)
  const [items, setItems] = useState<TreeItem[]>([
    {
      id: '1',
      content: '1. General Section',
      type: 'section',
      children: [
        {
          id: '1-1',
          content: 'Personal Subsection',
          type: 'subsection',
          children: [
            { id: '1-1-1', content: 'Question 1', type: 'question' },
            { id: '1-1-2', content: 'Question 2', type: 'question' },
          ],
        },
        {
          id: '1-2',
          content: 'New Subsection',
          type: 'subsection',
          children: [{ id: '1-2-1', content: 'Question 1', type: 'question' }],
        },
      ],
    },
    {
      id: '2',
      content: '2. Untitled Section',
      type: 'section',
      children: [],
    },
  ]);

  const [expanded, setExpanded] = useState<Set<string>>(new Set(['1', '1-1']));
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  const handleToggle = (id: string) => {
    setExpanded((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      setDropTargetId(null);
      return;
    }

    // Find the active item and determine where it would drop
    const activeItem = findItemDeep(items, active.id as string);
    const overItem = findItemDeep(items, over.id as string);

    if (!activeItem || !overItem) {
      setDropTargetId(null);
      return;
    }

    // Auto-expand sections/subsections when hovering over them during drag
    if (
      (overItem.type === 'section' || overItem.type === 'subsection') &&
      !expanded.has(overItem.id) &&
      overItem.children &&
      overItem.children.length > 0
    ) {
      setExpanded((prev) => new Set([...prev, overItem.id]));
    }

    // If dragging a question, highlight the section/subsection it will be added to
    if (activeItem.type === 'question') {
      const overParent = findParentItem(items, over.id as string);

      // If over item is a section or subsection, that's the target
      if (overItem.type === 'section' || overItem.type === 'subsection') {
        setDropTargetId(overItem.id);
      }
      // If over item is another question, the parent is the target
      else if (overParent) {
        setDropTargetId(overParent.id);
      } else {
        setDropTargetId(null);
      }
    }
    // Similar logic for subsections dropping into sections
    else if (activeItem.type === 'subsection') {
      const overParent = findParentItem(items, over.id as string);

      if (overItem.type === 'section') {
        setDropTargetId(overItem.id);
      } else if (overParent && overParent.type === 'section') {
        setDropTargetId(overParent.id);
      } else {
        setDropTargetId(null);
      }
    } else {
      setDropTargetId(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setDropTargetId(null);

    if (!over || active.id === over.id) return;

    setItems((items) => {
      const activeItem = findItemDeep(items, active.id as string);
      const overItem = findItemDeep(items, over.id as string);

      if (!activeItem || !overItem) return items;

      // Find the parent of both items
      const activeParent = findParentItem(items, active.id as string);
      const overParent = findParentItem(items, over.id as string);

      // Determine the actual drop target
      // If we're hovering over a section/subsection directly, we want to drop INTO it
      let actualDropTarget: TreeItem | null = null;

      if (overItem.type === 'section' || overItem.type === 'subsection') {
        // Dropping INTO the section/subsection
        actualDropTarget = overItem;
      } else {
        // Dropping near a sibling item (use its parent)
        actualDropTarget = overParent;
      }

      // Validate if this drop is allowed based on item types
      if (!isValidDrop(activeItem, actualDropTarget)) {
        console.warn('Invalid drop: Type mismatch');
        return items; // Cancel the drop
      }

      // Remove the active item from its current location
      const itemsWithoutActive = removeItemDeep(items, active.id as string);

      // Special case: Dropping INTO a section/subsection
      if (
        actualDropTarget &&
        (actualDropTarget.type === 'section' ||
          actualDropTarget.type === 'subsection')
      ) {
        // We're dropping INTO the container
        const updateContainer = (items: TreeItem[]): TreeItem[] => {
          return items.map((item) => {
            if (item.id === actualDropTarget.id) {
              // Add the active item to this container's children
              const existingChildren = item.children || [];
              return { ...item, children: [...existingChildren, activeItem] };
            }
            if (item.children) {
              return { ...item, children: updateContainer(item.children) };
            }
            return item;
          });
        };
        return updateContainer(itemsWithoutActive);
      }

      // Regular case: Dropping NEAR an item (use sibling logic)
      // Recalculate overParent after removal
      const overParentAfterRemoval = findParentItem(
        itemsWithoutActive,
        over.id as string,
      );

      // Get the array where the over item is located
      let targetArray: TreeItem[];
      if (overParentAfterRemoval) {
        targetArray = overParentAfterRemoval.children || [];
      } else {
        targetArray = itemsWithoutActive;
      }

      // Find the index of the over item in the target array
      const overIndex = targetArray.findIndex((item) => item.id === over.id);

      // Check if we're moving within the same parent
      const sameParent =
        activeParent?.id === overParentAfterRemoval?.id ||
        (!activeParent && !overParentAfterRemoval);

      let newTargetArray: TreeItem[];

      if (
        sameParent &&
        activeParent === null &&
        overParentAfterRemoval === null
      ) {
        // Both are at root level - use arrayMove
        const activeIndex = items.findIndex((item) => item.id === active.id);
        const overIndexInItems = items.findIndex((item) => item.id === over.id);
        newTargetArray = arrayMove(items, activeIndex, overIndexInItems);
      } else if (sameParent && activeParent && overParentAfterRemoval) {
        // Both are in the same parent - use arrayMove
        const originalArray = activeParent.children || [];
        const activeIndex = originalArray.findIndex(
          (item) => item.id === active.id,
        );
        const overIndexInOriginal = originalArray.findIndex(
          (item) => item.id === over.id,
        );
        newTargetArray = arrayMove(
          originalArray,
          activeIndex,
          overIndexInOriginal,
        );
      } else {
        // Moving to a different parent - insert at the over position
        newTargetArray = [...targetArray];
        newTargetArray.splice(overIndex, 0, activeItem);
      }

      // Rebuild the tree
      if (
        sameParent &&
        activeParent === null &&
        overParentAfterRemoval === null
      ) {
        // Return the new root array directly
        return newTargetArray;
      } else if (overParentAfterRemoval) {
        // Update the parent with the new children array
        const updateParent = (items: TreeItem[]): TreeItem[] => {
          return items.map((item) => {
            if (item.id === overParentAfterRemoval.id) {
              return { ...item, children: newTargetArray };
            }
            if (item.children) {
              return { ...item, children: updateParent(item.children) };
            }
            return item;
          });
        };
        return updateParent(itemsWithoutActive);
      } else {
        return newTargetArray;
      }
    });
  };

  const activeItem = activeId ? findItemDeep(items, activeId as string) : null;

  return (
    <div className='app'>
      <h1>Nested Sortable Navigator</h1>
      <div className='tree-container'>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <SortableTree
            items={items}
            onToggle={handleToggle}
            expanded={expanded}
            depth={0}
            dropTargetId={dropTargetId}
            isDragging={activeId !== null}
          />
          <DragOverlay>
            {activeItem ? (
              <div className='tree-item drag-overlay'>
                <span className='item-content'>{activeItem.content}</span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}

export default App;

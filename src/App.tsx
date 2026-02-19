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
export interface TreeItem {
  id: string;
  content: string;
  children?: TreeItem[];
  isExpandable?: boolean;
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
}

function SortableItem({ item, onToggle, expanded, depth }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expanded.has(item.id);

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className='tree-item'
        style={{ paddingLeft: `${depth * 20}px` }}
        {...attributes}
        {...listeners}
      >
        {hasChildren && (
          <button
            className='expand-button'
            onClick={(e) => {
              e.stopPropagation();
              onToggle(item.id);
            }}
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        )}
        {!hasChildren && <span className='expand-placeholder' />}
        <span className='item-content'>{item.content}</span>
      </div>
      {hasChildren && isExpanded && (
        <div className='tree-children'>
          <SortableTree
            items={item.children!}
            onToggle={onToggle}
            expanded={expanded}
            depth={depth + 1}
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
}

function SortableTree({ items, onToggle, expanded, depth }: SortableTreeProps) {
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
        />
      ))}
    </SortableContext>
  );
}

// Main App Component
function App() {
  const [items, setItems] = useState<TreeItem[]>([
    {
      id: '1',
      content: 'Project Root',
      isExpandable: true,
      children: [
        { id: '1-1', content: 'File 1.1' },
        {
          id: '1-2',
          content: 'Folder A',
          isExpandable: true,
          children: [
            { id: '1-2-1', content: 'File A.1' },
            { id: '1-2-2', content: 'File A.2' },
            {
              id: '1-2-3',
              content: 'Subfolder B',
              isExpandable: true,
              children: [
                { id: '1-2-3-1', content: 'File B.1' },
                { id: '1-2-3-2', content: 'File B.2' },
              ],
            },
          ],
        },
        { id: '1-3', content: 'File 1.3' },
      ],
    },
    {
      id: '2',
      content: 'Documents',
      isExpandable: true,
      children: [
        { id: '2-1', content: 'Document 1' },
        { id: '2-2', content: 'Document 2' },
      ],
    },
    {
      id: '3',
      content: 'Settings',
      isExpandable: true,
      children: [
        { id: '3-1', content: 'General' },
        { id: '3-2', content: 'Advanced' },
      ],
    },
  ]);

  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(['1', '1-2', '2', '3']),
  );
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);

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
    if (!over || active.id === over.id) return;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) return;

    setItems((items) => {
      const activeItem = findItemDeep(items, active.id as string);
      const overItem = findItemDeep(items, over.id as string);

      if (!activeItem || !overItem) return items;

      // Remove the active item from its current location
      const itemsWithoutActive = removeItemDeep(items, active.id as string);

      // Find the parent of both items
      const activeParent = findParentItem(items, active.id as string);
      const overParent = findParentItem(itemsWithoutActive, over.id as string);

      // Get the array where the over item is located
      let targetArray: TreeItem[];
      if (overParent) {
        targetArray = overParent.children || [];
      } else {
        targetArray = itemsWithoutActive;
      }

      // Find the index of the over item in the target array
      const overIndex = targetArray.findIndex((item) => item.id === over.id);

      // Check if we're moving within the same parent
      const sameParent =
        activeParent?.id === overParent?.id || (!activeParent && !overParent);

      let newTargetArray: TreeItem[];

      if (sameParent && activeParent === null && overParent === null) {
        // Both are at root level - use arrayMove
        const activeIndex = items.findIndex((item) => item.id === active.id);
        const overIndexInItems = items.findIndex((item) => item.id === over.id);
        newTargetArray = arrayMove(items, activeIndex, overIndexInItems);
      } else if (sameParent && activeParent && overParent) {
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
      if (sameParent && activeParent === null && overParent === null) {
        // Return the new root array directly
        return newTargetArray;
      } else if (overParent) {
        // Update the parent with the new children array
        const updateParent = (items: TreeItem[]): TreeItem[] => {
          return items.map((item) => {
            if (item.id === overParent.id) {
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

/**
 * Main Application Component
 * Nested Sortable Navigator with drag and drop functionality
 */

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
import type { TreeItem } from './types/tree.types';
import { SortableTree } from './components/SortableTree';
import { useDragAndDrop } from './hooks/useDragAndDrop';
import { findItemById } from './utils/treeUtils';
import { initialTreeData, initialExpandedIds } from './data/mockData';
import { DRAG_ACTIVATION_DISTANCE } from './constants/treeConstants';
import './App.css';

/**
 * Main application component
 * Manages the tree state and drag-and-drop interactions
 */
function App() {
  // Tree data state
  const [items, setItems] = useState<TreeItem[]>(initialTreeData);
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(initialExpandedIds),
  );
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);

  // Drag and drop functionality
  const {
    dropTargetId,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    resetDragState,
  } = useDragAndDrop();

  // Configure drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: DRAG_ACTIVATION_DISTANCE,
      },
    }),
  );

  /**
   * Toggles the expanded state of an item
   */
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

  /**
   * Handles the start of a drag operation
   */
  const onDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
    handleDragStart(event.active.id as string);
  };

  /**
   * Handles drag over events for visual feedback
   */
  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      resetDragState();
      return;
    }

    handleDragOver(
      items,
      active.id as string,
      over.id as string,
      expanded,
      setExpanded,
    );
  };

  /**
   * Handles the end of a drag operation
   */
  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    resetDragState();

    if (!over || active.id === over.id) return;

    const newItems = handleDragEnd(
      items,
      active.id as string,
      over.id as string,
    );
    setItems(newItems);
  };

  // Find the currently dragged item for drag overlay
  const activeItem = activeId ? findItemById(items, activeId as string) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className='app'>
        <div className='navigator'>
          <h2>Nested Sortable Navigator</h2>
          <div>
            <SortableTree
              items={items}
              onToggle={handleToggle}
              expanded={expanded}
              depth={0}
              dropTargetId={dropTargetId}
              isDragging={activeId !== null}
            />
          </div>
        </div>
      </div>
      <DragOverlay>
        {activeItem ? (
          <div className={`tree-item tree-item-${activeItem.type} dragging`}>
            <span className='item-content'>{activeItem.content}</span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default App;

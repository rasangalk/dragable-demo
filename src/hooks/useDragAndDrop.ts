/**
 * Custom hook for managing drag and drop operations
 */

import { useState, useCallback } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import type { TreeItem } from '../types/tree.types';
import {
  findItemById,
  findParentItem,
  removeItemById,
  addItemToContainer,
  updateParentChildren,
} from '../utils/treeUtils';
import { isValidDrop, isContainer } from '../utils/validationUtils';

interface UseDragAndDropReturn {
  dropTargetId: string | null;
  handleDragStart: (itemId: string) => void;
  handleDragOver: (
    items: TreeItem[],
    activeId: string,
    overId: string,
    expanded: Set<string>,
    setExpanded: React.Dispatch<React.SetStateAction<Set<string>>>,
  ) => void;
  handleDragEnd: (
    items: TreeItem[],
    activeId: string,
    overId: string,
  ) => TreeItem[];
  resetDragState: () => void;
}

/**
 * Hook to manage drag and drop state and operations
 */
export function useDragAndDrop(): UseDragAndDropReturn {
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);

  const handleDragStart = useCallback((_itemId: string) => {
    // Drag start logic is minimal - just tracking
  }, []);

  const handleDragOver = useCallback(
    (
      items: TreeItem[],
      activeId: string,
      overId: string,
      expanded: Set<string>,
      setExpanded: React.Dispatch<React.SetStateAction<Set<string>>>,
    ) => {
      const activeItem = findItemById(items, activeId);
      const overItem = findItemById(items, overId);

      if (!activeItem || !overItem) {
        setDropTargetId(null);
        return;
      }

      // Auto-expand containers when hovering during drag
      if (
        isContainer(overItem) &&
        !expanded.has(overItem.id) &&
        overItem.children &&
        overItem.children.length > 0
      ) {
        setExpanded((prev) => new Set([...prev, overItem.id]));
      }

      // Determine and set the drop target
      const overParent = findParentItem(items, overId);

      if (activeItem.type === 'question') {
        if (isContainer(overItem)) {
          setDropTargetId(overItem.id);
        } else if (overParent) {
          setDropTargetId(overParent.id);
        } else {
          setDropTargetId(null);
        }
      } else if (activeItem.type === 'subsection') {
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
    },
    [],
  );

  const handleDragEnd = useCallback(
    (items: TreeItem[], activeId: string, overId: string): TreeItem[] => {
      const activeItem = findItemById(items, activeId);
      const overItem = findItemById(items, overId);

      if (!activeItem || !overItem) return items;

      const activeParent = findParentItem(items, activeId);
      const overParent = findParentItem(items, overId);

      // Determine the actual drop target
      const actualDropTarget = isContainer(overItem) ? overItem : overParent;

      // Validate drop
      if (!isValidDrop(activeItem, actualDropTarget)) {
        console.warn('Invalid drop: Hierarchy rules violated');
        return items;
      }

      // Remove active item from current location
      const itemsWithoutActive = removeItemById(items, activeId);

      // Case 1: Dropping INTO a container
      if (actualDropTarget && isContainer(actualDropTarget)) {
        return addItemToContainer(
          itemsWithoutActive,
          actualDropTarget.id,
          activeItem,
        );
      }

      // Case 2: Dropping as sibling (sorting within same parent)
      const overParentAfterRemoval = findParentItem(itemsWithoutActive, overId);
      const targetArray = overParentAfterRemoval
        ? overParentAfterRemoval.children || []
        : itemsWithoutActive;

      const overIndex = targetArray.findIndex((item) => item.id === overId);
      const sameParent =
        activeParent?.id === overParentAfterRemoval?.id ||
        (!activeParent && !overParentAfterRemoval);

      let newTargetArray: TreeItem[];

      // Both at root level
      if (sameParent && !activeParent && !overParentAfterRemoval) {
        const activeIndex = items.findIndex((item) => item.id === activeId);
        const overIndexInItems = items.findIndex((item) => item.id === overId);
        newTargetArray = arrayMove(items, activeIndex, overIndexInItems);
        return newTargetArray;
      }

      // Both in same parent
      if (sameParent && activeParent && overParentAfterRemoval) {
        const originalArray = activeParent.children || [];
        const activeIndex = originalArray.findIndex(
          (item) => item.id === activeId,
        );
        const overIndexInOriginal = originalArray.findIndex(
          (item) => item.id === overId,
        );
        newTargetArray = arrayMove(
          originalArray,
          activeIndex,
          overIndexInOriginal,
        );
      } else {
        // Moving to different parent
        newTargetArray = [...targetArray];
        newTargetArray.splice(overIndex, 0, activeItem);
      }

      // Update the parent with new children
      if (overParentAfterRemoval) {
        return updateParentChildren(
          itemsWithoutActive,
          overParentAfterRemoval.id,
          newTargetArray,
        );
      }

      return newTargetArray;
    },
    [],
  );

  const resetDragState = useCallback(() => {
    setDropTargetId(null);
  }, []);

  return {
    dropTargetId,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    resetDragState,
  };
}

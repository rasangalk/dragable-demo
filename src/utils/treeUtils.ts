/**
 * Utility functions for tree manipulation and traversal
 */

import type { TreeItem } from '../types/tree.types';

/**
 * Recursively searches for an item in the tree by its ID
 * @param items - Array of tree items to search
 * @param itemId - ID of the item to find
 * @returns The found item or undefined
 */
export function findItemById(
  items: TreeItem[],
  itemId: string,
): TreeItem | undefined {
  for (const item of items) {
    if (item.id === itemId) {
      return item;
    }
    if (item.children) {
      const found = findItemById(item.children, itemId);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * Recursively removes an item from the tree by its ID
 * @param items - Array of tree items
 * @param itemId - ID of the item to remove
 * @returns New array with the item removed
 */
export function removeItemById(items: TreeItem[], itemId: string): TreeItem[] {
  return items
    .filter((item) => item.id !== itemId)
    .map((item) => ({
      ...item,
      children: item.children ? removeItemById(item.children, itemId) : [],
    }));
}

/**
 * Finds the parent item of a given child in the tree
 * @param items - Array of tree items to search
 * @param childId - ID of the child whose parent to find
 * @returns The parent item or null if not found
 */
export function findParentItem(
  items: TreeItem[],
  childId: string,
): TreeItem | null {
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

/**
 * Adds an item to a container's children
 * @param items - Array of tree items
 * @param containerId - ID of the container to add to
 * @param itemToAdd - The item to add
 * @returns New array with the item added
 */
export function addItemToContainer(
  items: TreeItem[],
  containerId: string,
  itemToAdd: TreeItem,
): TreeItem[] {
  return items.map((item) => {
    if (item.id === containerId) {
      const existingChildren = item.children || [];
      return { ...item, children: [...existingChildren, itemToAdd] };
    }
    if (item.children) {
      return {
        ...item,
        children: addItemToContainer(item.children, containerId, itemToAdd),
      };
    }
    return item;
  });
}

/**
 * Updates the children of a specific parent in the tree
 * @param items - Array of tree items
 * @param parentId - ID of the parent to update
 * @param newChildren - New children array
 * @returns New array with updated parent
 */
export function updateParentChildren(
  items: TreeItem[],
  parentId: string,
  newChildren: TreeItem[],
): TreeItem[] {
  return items.map((item) => {
    if (item.id === parentId) {
      return { ...item, children: newChildren };
    }
    if (item.children) {
      return {
        ...item,
        children: updateParentChildren(item.children, parentId, newChildren),
      };
    }
    return item;
  });
}

/**
 * Counts the number of questions in a subsection
 * @param item - The tree item to count questions for
 * @returns Number of questions
 */
export function countQuestions(item: TreeItem): number {
  if (!item.children) return 0;
  return item.children.filter((child) => child.type === 'question').length;
}

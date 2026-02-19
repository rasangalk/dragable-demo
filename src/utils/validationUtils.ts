/**
 * Validation utilities for drag and drop operations
 */

import type { TreeItem } from '../types/tree.types';

/**
 * Validates if a drop operation is allowed based on item types and hierarchy rules
 *
 * Hierarchy rules:
 * - Sections can only be at root level (no parent)
 * - Subsections can only be inside sections
 * - Questions can be inside sections or subsections (but not at root)
 *
 * @param activeItem - The item being dragged
 * @param targetParent - The intended parent container (null for root level)
 * @returns true if the drop is valid, false otherwise
 */
export function isValidDrop(
  activeItem: TreeItem,
  targetParent: TreeItem | null,
): boolean {
  // Sections can only be at root (depth 0)
  if (activeItem.type === 'section') {
    return targetParent === null;
  }

  // Subsections can only be inside sections (depth 1)
  if (activeItem.type === 'subsection') {
    return targetParent !== null && targetParent.type === 'section';
  }

  // Questions can be inside sections (depth 1) or subsections (depth 2)
  if (activeItem.type === 'question') {
    if (targetParent === null) return false; // Questions can't be at root
    return (
      targetParent.type === 'section' || targetParent.type === 'subsection'
    );
  }

  return false;
}

/**
 * Determines if an item can have children
 * @param item - The item to check
 * @returns true if the item can have children
 */
export function canHaveChildren(item: TreeItem): boolean {
  return item.type === 'section' || item.type === 'subsection';
}

/**
 * Checks if an item is a container (section or subsection)
 * @param item - The item to check
 * @returns true if the item is a container
 */
export function isContainer(item: TreeItem): boolean {
  return item.type === 'section' || item.type === 'subsection';
}

/**
 * Mock data for initial tree structure
 */

import type { TreeItem } from '../types/tree.types';

/**
 * Initial tree data with sample sections, subsections, and questions
 */
export const initialTreeData: TreeItem[] = [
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
];

/**
 * Initial set of expanded item IDs
 */
export const initialExpandedIds: string[] = ['1', '1-1'];

/**
 * Mock data for initial tree structure
 */

import type { TreeItem, Section } from '../types/tree.types';

/**
 * Raw data structure from API/backend
 */
const rawData: Section[] = [
  {
    id: 1,
    displayId: 1,
    name: 'Technical Skills',
    description: '',
    isSelected: false,
    questions: [
      {
        isSelected: false,
        id: 1,
        displayId: '1.1',
        question: 'Your frontend contributions',
        type: 'LONG_ANSWER',
        optional: false,
      },
    ],
    subSections: [
      {
        id: 1,
        displayId: '1.1',
        name: 'Frontend Technologies',
        description: '',
        questions: [
          {
            id: 1,
            displayId: '1.1.1',
            question: 'How much are you familiar with Next js',
            type: 'LINEAR_SCALE',
            comments: false,
            optional: false,
            max: 2,
            min: 1,
            isSelected: false,
          },
          {
            id: 2,
            displayId: '1.1.2',
            question: 'How expertise you are on redux',
            type: 'LINEAR_SCALE',
            comments: false,
            optional: false,
            max: 2,
            min: 1,
            isSelected: false,
          },
        ],
        isSelected: false,
      },
    ],
  },
  {
    id: 2,
    displayId: 2,
    name: 'Soft skills',
    description: '',
    isSelected: false,
    questions: [
      {
        id: 1,
        displayId: '2.1',
        question:
          'How clearly does the employee communicate ideas in meetings and written messages?',
        type: 'LINEAR_SCALE',
        comments: false,
        optional: false,
        max: 2,
        min: 1,
        isSelected: false,
      },
      {
        id: 2,
        displayId: '2.2',
        question:
          'Does the employee actively listen and respond thoughtfully to others?',
        type: 'LINEAR_SCALE',
        comments: false,
        optional: false,
        max: 2,
        min: 1,
        isSelected: false,
      },
    ],
    subSections: [
      {
        id: 1,
        displayId: '2.1',
        name: 'Teamwork and Collaboration',
        description: '',
        questions: [
          {
            id: 1,
            displayId: '2.1.1',
            question:
              'How well does the employee work with colleagues across teams?',
            type: 'LINEAR_SCALE',
            comments: false,
            optional: false,
            max: 2,
            min: 1,
            isSelected: false,
          },
          {
            id: 2,
            displayId: '2.1.2',
            question:
              'Does the employee contribute positively to team dynamics?',
            type: 'LINEAR_SCALE',
            comments: false,
            optional: false,
            max: 2,
            min: 1,
            isSelected: false,
          },
        ],
        isSelected: true,
      },
    ],
  },
];

/**
 * Transforms raw data into TreeItem structure for drag-and-drop
 */
function transformToTreeItems(sections: Section[]): TreeItem[] {
  return sections.map((section) => {
    const children: TreeItem[] = [];

    // Add section-level questions first
    section.questions.forEach((question) => {
      children.push({
        id: `section-${section.id}-question-${question.id}`,
        displayId: question.displayId,
        content: question.question,
        type: 'question',
        isSelected: question.isSelected,
        questionData: question,
      });
    });

    // Add subsections
    section.subSections.forEach((subSection) => {
      const subSectionChildren: TreeItem[] = subSection.questions.map(
        (question) => ({
          id: `section-${section.id}-subsection-${subSection.id}-question-${question.id}`,
          displayId: question.displayId,
          content: question.question,
          type: 'question' as const,
          isSelected: question.isSelected,
          questionData: question,
        }),
      );

      children.push({
        id: `section-${section.id}-subsection-${subSection.id}`,
        displayId: subSection.displayId,
        content: subSection.name,
        type: 'subsection',
        description: subSection.description,
        isSelected: subSection.isSelected,
        children: subSectionChildren,
      });
    });

    return {
      id: `section-${section.id}`,
      displayId: section.displayId,
      content: section.name,
      type: 'section',
      description: section.description,
      isSelected: section.isSelected,
      children,
    };
  });
}

/**
 * Initial tree data with transformed structure
 */
export const initialTreeData: TreeItem[] = transformToTreeItems(rawData);

/**
 * Initial set of expanded item IDs (expand first section and its first subsection)
 */
export const initialExpandedIds: string[] = [
  'section-1',
  'section-1-subsection-1',
  'section-2',
  'section-2-subsection-1',
];

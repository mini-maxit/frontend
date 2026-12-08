import * as m from '#lib/paraglide/messages.js';
import { ResourceType } from '#lib/dto/accessControl.js';

/** The collaborator texts and links that differ per resource; the rest use collaborators_* keys. */
export const collaboratorTexts = {
  [ResourceType.Contests]: {
    info: 'contest',
    backHref: '/dashboard/teacher/contests',
    pageTitle: (id: number) => m.contest_collaborators_page_title({ contestId: id.toString() }),
    title: m.contest_collaborators_title,
    emptyDescription: m.contest_collaborators_no_collaborators_description,
    removeConfirmDescription: m.contest_collaborators_remove_confirm_description
  },
  [ResourceType.Tasks]: {
    info: 'task',
    backHref: '/dashboard/teacher/tasks',
    pageTitle: (id: number) => m.task_collaborators_page_title({ taskId: id.toString() }),
    title: m.task_collaborators_title,
    emptyDescription: m.task_collaborators_no_collaborators_description,
    removeConfirmDescription: m.task_collaborators_remove_confirm_description
  },
  [ResourceType.Groups]: {
    info: 'group',
    backHref: '/dashboard/teacher/groups',
    pageTitle: (id: number) => m.group_collaborators_page_title({ groupId: id.toString() }),
    title: m.group_collaborators_title,
    emptyDescription: m.group_collaborators_no_collaborators_description,
    removeConfirmDescription: m.group_collaborators_remove_confirm_description
  }
} as const;

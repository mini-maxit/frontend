import { AppRoutes } from '#lib/routes.js';
import { delocalizePath } from '#lib/routes.js';
import { m } from '#lib/paraglide/messages.js';

export function getDashboardTitleTranslationFromPathname(pathname: string): string {
  const path = delocalizePath(pathname);

  // Map dashboard routes to their translation keys
  const routeTitleMap: Record<string, () => string> = {
    [AppRoutes.Dashboard]: () => m.header_dashboard(),
    [AppRoutes.UserSubmissions]: () => m.sidebar_your_submissions(),
    [AppRoutes.UserContests]: () => m.sidebar_your_contests(),
    [AppRoutes.BrowseContests]: () => m.sidebar_browse_contests(),
    [AppRoutes.UserTasks]: () => m.sidebar_your_tasks(),
    [AppRoutes.UserProfile]: () => m.sidebar_profile(),
    [AppRoutes.UserProfileEdit]: () => m.profile_edit_profile(),
    [AppRoutes.Admin]: () => m.sidebar_admin(),
    [AppRoutes.TeacherContests]: () => m.sidebar_admin_contests(),
    [AppRoutes.TeacherGroups]: () => m.groups_management_title(),
    [AppRoutes.TeacherTasks]: () => m.sidebar_admin_tasks(),
    [AppRoutes.AdminUsers]: () => m.admin_users_title(),
    [AppRoutes.AdminLanguages]: () => m.admin_languages_title(),
    [AppRoutes.AdminWorkerMonitoring]: () => m.sidebar_admin_monitoring()
  };

  if (path.match(/^\/dashboard\/admin\/users\/\d+$/)) {
    return m.admin_user_activity_title();
  }

  // Check for dynamic routes (e.g., /dashboard/teacher/tasks/[taskId])
  if (path.match(/^\/dashboard\/teacher\/tasks\/\d+$/)) {
    return m.header_task_details();
  }

  // Check for teacher contest task user stats (e.g., /dashboard/teacher/contests/[contestId]/tasks/[taskId]/user-stats)
  if (path.match(/^\/dashboard\/teacher\/contests\/\d+\/tasks\/\d+\/user-stats/)) {
    return m.task_user_stats_title();
  }

  // Check for teacher contest user stats (e.g., /dashboard/teacher/contests/[contestId]/user-stats)
  if (path.match(/^\/dashboard\/teacher\/contests\/\d+\/user-stats/)) {
    return m.contest_user_stats_title();
  }

  // Check for teacher groups detail pages (e.g., /dashboard/teacher/groups/[groupId])
  if (path.match(/^\/dashboard\/teacher\/groups\/\d+/)) {
    return m.groups_management_title();
  }

  // Check for contest participants pages (e.g., /dashboard/teacher/contests/[contestId]/participants)
  if (path.match(/^\/dashboard\/teacher\/contests\/\d+\/participants/)) {
    return m.contest_participants_title();
  }

  // Check for contest tasks management page (e.g., /dashboard/teacher/contests/[contestId]/tasks)
  if (path.match(/^\/dashboard\/teacher\/contests\/\d+\/tasks$/)) {
    return m.admin_contest_tasks_manage_title();
  }

  // Return the translation for the route, or default to main dashboard title
  return routeTitleMap[path]?.() ?? m.header_dashboard();
}

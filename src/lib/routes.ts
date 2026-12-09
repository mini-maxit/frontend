import { deLocalizeUrl } from '#lib/paraglide/runtime.js';

export enum AppRoutes {
  Home = '/',
  Login = '/login',
  Register = '/register',
  ForgotPassword = '/forgot-password',

  Hero = '/#hero',
  Features = '/#features',
  HowItWorks = '/#howitworks',
  CTA = '/#cta',

  Dashboard = '/dashboard',
  BrowseContests = `${AppRoutes.Dashboard}/contests`,
  UserSubmissions = `${AppRoutes.Dashboard}/user/submissions`,
  UserContests = `${AppRoutes.Dashboard}/user/contests`,
  UserContestTask = `${AppRoutes.Dashboard}/user/contests/`,
  UserTasks = `${AppRoutes.Dashboard}/user/tasks`,
  UserProfile = `${AppRoutes.Dashboard}/user/profile`,
  UserProfileEdit = `${AppRoutes.UserProfile}/edit`,

  Teacher = `${AppRoutes.Dashboard}/teacher`,
  TeacherContests = `${AppRoutes.Teacher}/contests`,
  TeacherGroups = `${AppRoutes.Teacher}/groups`,
  TeacherTasks = `${AppRoutes.Teacher}/tasks`,
  TeacherTaskCollaborators = `${AppRoutes.TeacherTasks}/`,
  TaskDetails = `${AppRoutes.TeacherTasks}/`,

  Admin = `${AppRoutes.Dashboard}/admin`,
  AdminUsers = `${AppRoutes.Admin}/users`,
  AdminLanguages = `${AppRoutes.Admin}/languages`,
  AdminWorkerMonitoring = `${AppRoutes.Admin}/worker-monitoring`,

  Error = '/error'
}

/**
 * Delocalizes a pathname by removing locale prefixes
 */
export function delocalizePath(pathname: string): string {
  return deLocalizeUrl(pathname).pathname;
}

export function isProtectedRoute(pathname: string): boolean {
  const delocalized = delocalizePath(pathname);
  return delocalized.startsWith(AppRoutes.Dashboard);
}

export function isPublicRoute(pathname: string): boolean {
  const delocalized = delocalizePath(pathname);
  const publicRoutes = [
    AppRoutes.Home,
    AppRoutes.Login,
    AppRoutes.Register,
    AppRoutes.ForgotPassword
  ];

  return publicRoutes.some((route) => delocalized === route || delocalized.startsWith(route));
}

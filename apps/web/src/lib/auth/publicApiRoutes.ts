import {
  ACCURACY_API_PATH,
  COMPARE_API_PATH,
  LOGIN_API_PATH,
  REFRESH_API_PATH,
  REGISTER_API_PATH,
} from "psp_course_work/shared/api/paths";

import type {
  AddPublicApiRouteProps,
  IsPublicApiRouteProps,
} from "./types/publicApiRoutes";

export const PUBLIC_API_ROUTES: readonly string[] = [
  LOGIN_API_PATH,
  REGISTER_API_PATH,
  REFRESH_API_PATH,
  ACCURACY_API_PATH,
  COMPARE_API_PATH,
];

export const isPublicApiRoute = (props: IsPublicApiRouteProps): boolean => {
  const { pathname, publicRoutes = PUBLIC_API_ROUTES } = props;
  return publicRoutes.includes(pathname);
};

export const addPublicApiRoute = (
  props: AddPublicApiRouteProps,
): readonly string[] => {
  const { pathname, publicRoutes = PUBLIC_API_ROUTES } = props;
  if (publicRoutes.includes(pathname)) {
    return publicRoutes;
  }
  return [...publicRoutes, pathname];
};
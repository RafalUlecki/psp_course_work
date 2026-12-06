export interface BuildAuthPathWithQueryProps {
  pathname: string;
  searchParams: URLSearchParams;
}

export const buildAuthPathWithQuery = (
  props: BuildAuthPathWithQueryProps,
): string => {
  const { pathname, searchParams } = props;
  const query = searchParams.toString();
  return query.length > 0 ? `${pathname}?${query}` : pathname;
};
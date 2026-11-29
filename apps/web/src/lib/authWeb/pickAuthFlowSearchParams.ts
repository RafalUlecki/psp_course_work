interface PickAuthFlowSearchParamsProps {
  searchParams: URLSearchParams;
}

export const pickAuthFlowSearchParams = (
  props: PickAuthFlowSearchParamsProps,
): URLSearchParams => {
  const { searchParams } = props;
  const next = new URLSearchParams();
  const ext = searchParams.get("ext");
  const state = searchParams.get("state");
  const extId = searchParams.get("extId");

  if (ext !== null) {
    next.set("ext", ext);
  }
  if (state !== null) {
    next.set("state", state);
  }
  if (extId !== null) {
    next.set("extId", extId);
  }

  return next;
};
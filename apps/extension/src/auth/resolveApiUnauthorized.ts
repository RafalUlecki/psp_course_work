export const isUnauthorizedResponse = (response: Response): boolean =>
  response.status === 401;

export interface HandleUnauthorizedProps {
  hadToken: boolean;
  onMarkSessionExpired: () => Promise<void>;
}

export const handleUnauthorizedResponse = async (
  props: HandleUnauthorizedProps,
): Promise<void> => {
  const { hadToken, onMarkSessionExpired } = props;

  if (!hadToken) {
    return;
  }

  await onMarkSessionExpired();
};
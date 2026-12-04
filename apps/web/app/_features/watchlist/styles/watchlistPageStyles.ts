import styled from "styled-components";

export const WatchlistPageFrame = styled.main`
  max-width: 720px;
  margin: 0 auto;
  padding: 32px 20px 48px;
  font-family: ${(props) => props.theme.fontSans};
  color: ${(props) => props.theme.foreground};
`;

export const WatchlistTitle = styled.h1`
  margin: 0 0 8px;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.2;
`;

export const WatchlistSubtitle = styled.p`
  margin: 0 0 24px;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: ${(props) => props.theme.mutedForeground};
`;

export const PreferencesCard = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 28px;
  padding: ${(props) => props.theme.spacingLg};
  border: 1px solid ${(props) => props.theme.border};
  border-radius: ${(props) => props.theme.radius};
  background: ${(props) => props.theme.paper};
`;

export const PreferencesHeading = styled.h2`
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
`;

export const PreferencesForm = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
`;

export const FieldBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const FieldLabel = styled.label`
  font-size: 0.8rem;
  font-weight: 600;
  color: ${(props) => props.theme.mutedForeground};
`;

export const ToggleRow = styled.div`
  display: inline-flex;
  gap: 3px;
  padding: 3px;
  border-radius: ${(props) => props.theme.radiusPill};
  background: ${(props) => props.theme.muted};
`;

interface ToggleButtonProps {
  $selected: boolean;
}

export const ToggleButton = styled.button<ToggleButtonProps>`
  border: none;
  background: ${(props) =>
    props.$selected ? props.theme.primary : "transparent"};
  color: ${(props) =>
    props.$selected ? props.theme.paper : props.theme.foreground};
  padding: 6px 12px;
  border-radius: ${(props) => props.theme.radiusPill};
  font: inherit;
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const SaveButton = styled.button`
  border: none;
  border-radius: ${(props) => props.theme.radius};
  padding: 10px 16px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  background: ${(props) => props.theme.primary};
  color: ${(props) => props.theme.paper};

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const InlineError = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${(props) => props.theme.destructive};
`;

export const SuccessNote = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${(props) => props.theme.mutedForeground};
`;

export const ItemList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const ItemRow = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid ${(props) => props.theme.border};
  border-radius: ${(props) => props.theme.radius};
  background: ${(props) => props.theme.background};
`;

export const PlayerName = styled.span`
  font-size: 15px;
  font-weight: 600;
`;

export const ItemActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const SecondaryButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 14px;
  border-radius: ${(props) => props.theme.radius};
  border: 1px solid ${(props) => props.theme.border};
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  color: ${(props) => props.theme.foreground};
  background: ${(props) => props.theme.paper};

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const RemoveButton = styled.button`
  padding: 8px 14px;
  border-radius: ${(props) => props.theme.radius};
  border: 1px solid ${(props) => props.theme.border};
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  color: ${(props) => props.theme.foreground};
  background: ${(props) => props.theme.muted};

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const EmptyState = styled.div`
  padding: 32px 20px;
  text-align: center;
  border: 1px dashed ${(props) => props.theme.border};
  border-radius: ${(props) => props.theme.radius};
  background: ${(props) => props.theme.muted};
`;

export const EmptyTitle = styled.h2`
  margin: 0 0 8px;
  font-size: 1.05rem;
  font-weight: 600;
`;

export const EmptyCopy = styled.p`
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
  color: ${(props) => props.theme.mutedForeground};
`;

export const LoadingText = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: ${(props) => props.theme.mutedForeground};
`;
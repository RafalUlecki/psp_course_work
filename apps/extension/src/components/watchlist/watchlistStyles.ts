import styled from "styled-components";

interface StarButtonProps {
  $watched: boolean;
}

export const StarButton = styled.button<StarButtonProps>`
  border: none;
  background: transparent;
  padding: 2px;
  margin: 0;
  cursor: pointer;
  font-size: 20px;
  line-height: 1;
  color: ${(props) =>
    props.$watched ? props.theme.star : props.theme.mutedForeground};

  &:hover:not(:disabled) {
    color: ${(props) =>
      props.$watched ? props.theme.starHover : props.theme.foreground};
  }

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;
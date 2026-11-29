import type { ReactElement } from "react";
import styled from "styled-components";

import { authBrandTokens } from "../styles/authBrandTokens";

interface PropHoverMascotProps {
  showCheckBadge?: boolean;
}

const MascotWrap = styled.div`
  position: relative;
  width: ${authBrandTokens.mascotSizePx}px;
  height: ${authBrandTokens.mascotSizePx}px;
`;

const MascotCircle = styled.div`
  width: 100%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(145deg, #f4f4f6 0%, #e8e8ed 100%);
  border: 2px solid ${authBrandTokens.ink};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  line-height: 1;
`;

const CheckBadge = styled.span`
  position: absolute;
  right: -4px;
  bottom: -4px;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 999px;
  background: ${authBrandTokens.lime};
  border: 2px solid ${authBrandTokens.ink};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 700;
`;

export const PropHoverMascot = (
  props: PropHoverMascotProps,
): ReactElement => {
  const { showCheckBadge = false } = props;

  return (
    <MascotWrap aria-hidden="true">
      <MascotCircle>🏀</MascotCircle>
      {showCheckBadge ? <CheckBadge>✓</CheckBadge> : null}
    </MascotWrap>
  );
};
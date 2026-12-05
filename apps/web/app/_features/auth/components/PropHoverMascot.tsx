import type { ReactElement } from "react";
import styled from "styled-components";

import { HoverateMascot3d } from "../../../_app/components/HoverateMascot3d";
import { authBrandTokens } from "../styles/authBrandTokens";

interface PropHoverMascotProps {
  showCheckBadge?: boolean;
}

const MascotWrap = styled.div`
  position: relative;
  width: ${authBrandTokens.mascotSizePx}px;
  height: ${authBrandTokens.mascotSizePx}px;
  display: flex;
  align-items: center;
  justify-content: center;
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
      <HoverateMascot3d sizePx={authBrandTokens.mascotSizePx} />
      {showCheckBadge ? <CheckBadge>✓</CheckBadge> : null}
    </MascotWrap>
  );
};
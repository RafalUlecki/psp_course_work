import styled from "styled-components";

import { designTokens } from "psp_course_work/shared/design/tokens";

export const SharePageFrame = styled.main`
  min-height: 100vh;
  background: ${designTokens.colors.muted};
  color: ${designTokens.colors.foreground};
  font-family: ${designTokens.typography.fontSans};
  padding: 32px 20px 48px;
`;

export const SharePageLayout = styled.div`
  max-width: 920px;
  margin: 0 auto;
  display: grid;
  gap: 28px;

  @media (min-width: 880px) {
    grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
    align-items: start;
  }
`;

export const SharePageTitle = styled.h1`
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

export const SharePageSubtitle = styled.p`
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.45;
  color: ${designTokens.colors.mutedForeground};
`;

export const DemoPanel = styled.section`
  background: ${designTokens.colors.paper};
  border: 1px solid ${designTokens.colors.border};
  border-radius: ${designTokens.radius.card};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const FieldBlock = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: ${designTokens.colors.mutedForeground};
`;

export const TextInput = styled.input`
  border: 1px solid ${designTokens.colors.border};
  border-radius: 8px;
  padding: 8px 10px;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  color: ${designTokens.colors.foreground};
  background: ${designTokens.colors.paper};

  &:focus-visible {
    outline: 2px solid rgba(11, 11, 12, 0.2);
    outline-offset: 1px;
  }
`;

export const FieldError = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: ${designTokens.colors.destructive};
`;

export const CopySummaryButton = styled.button`
  margin-top: 4px;
  border: none;
  border-radius: 999px;
  padding: 12px 18px;
  width: 100%;
  background: ${designTokens.colors.success};
  color: ${designTokens.colors.foreground};
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${designTokens.colors.foreground};
    outline-offset: 2px;
  }
`;

export const CopyStatus = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
  color: ${designTokens.colors.mutedForeground};
`;

export const PreviewColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 400px;
  justify-self: start;
`;
import styled from "styled-components";

export const AccuracyPageFrame = styled.main`
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.25rem 3rem;
  font-family:
    system-ui,
    -apple-system,
    Segoe UI,
    Roboto,
    sans-serif;
  color: #0f172a;
`;

export const AccuracyTitle = styled.h1`
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
  font-weight: 700;
`;

export const AccuracySubtitle = styled.p`
  margin: 0 0 1.5rem;
  color: #475569;
`;

export const FilterForm = styled.form`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
  align-items: flex-end;
  margin-bottom: 1.5rem;
`;

export const FieldBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

export const FieldLabel = styled.label`
  font-size: 0.85rem;
  font-weight: 600;
`;

export const TextInput = styled.input<{ $hasError?: boolean }>`
  padding: 0.5rem 0.65rem;
  border-radius: 6px;
  border: 1px solid ${(props) => (props.$hasError ? "#dc2626" : "#cbd5e1")};
  font-size: 1rem;
  min-width: 11rem;
  font-variant-numeric: tabular-nums;
`;

export const ApplyButton = styled.button`
  padding: 0.55rem 1rem;
  border-radius: 6px;
  border: none;
  background: #1d4ed8;
  color: #fff;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const InlineError = styled.p`
  margin: 0;
  color: #dc2626;
  font-size: 0.85rem;
`;

export const StatsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
  margin-bottom: 1.75rem;
`;

export const StatTile = styled.div`
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.9rem 1rem;
  background: #f8fafc;
`;

export const StatLabel = styled.div`
  font-size: 0.8rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.03em;
`;

export const StatValue = styled.div`
  margin-top: 0.35rem;
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
`;

export const StatHint = styled.div`
  margin-top: 0.2rem;
  font-size: 0.8rem;
  color: #64748b;
`;

export const CalibrationTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
`;

export const Th = styled.th`
  text-align: left;
  padding: 0.55rem 0.5rem;
  border-bottom: 1px solid #cbd5e1;
  font-size: 0.85rem;
`;

export const Td = styled.td`
  padding: 0.55rem 0.5rem;
  border-bottom: 1px solid #e2e8f0;
  vertical-align: middle;
`;

export const BarTrack = styled.div`
  height: 0.65rem;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
  min-width: 7rem;
`;

export const BarFill = styled.div<{ $widthPercent: number }>`
  height: 100%;
  width: ${(props) => props.$widthPercent}%;
  background: #1d4ed8;
`;

export const LoadingText = styled.p`
  color: #475569;
`;

const formatRate = (value: number): string => `${(value * 100).toFixed(1)}%`;

export const formatPercent = formatRate;

export const formatOptionalPercent = (
  value: number | null,
): string => (value === null ? "—" : formatRate(value));

export const formatOptionalNumber = (value: number | null): string =>
  value === null ? "—" : value.toFixed(3);
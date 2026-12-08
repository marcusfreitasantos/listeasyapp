import styled from "styled-components/native";

export const ChartFrame = styled.View`
  min-height: 140px;
`;

export const CardsRow = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.defaultSizes.xxSmall};
  margin-top: ${({ theme }) => theme.defaultSizes.small};
`;

export const SummaryCard = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.thirdColor};
  border-radius: ${({ theme }) => theme.defaultBorderRadius};
  padding: ${({ theme }) => theme.defaultSizes.small};
`;

export const AverageCard = styled.View`
  background-color: ${({ theme }) => theme.thirdColor};
  border-radius: ${({ theme }) => theme.defaultBorderRadius};
  padding: ${({ theme }) => theme.defaultSizes.small};
  margin-top: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const CardLabel = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
`;

export const CardValue = styled.Text`
  color: ${({ theme }) => theme.primaryColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.medium};
  font-weight: 700;
  margin-top: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const TrendText = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  margin-top: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const LimitationText = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  font-style: italic;
  margin-top: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const ReportHeader = styled.View`
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
`;

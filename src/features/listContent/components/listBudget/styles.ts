import styled from "styled-components/native";

export const BudgetCard = styled.View`
  background-color: ${({ theme }) => theme.thirdColor};
  border-radius: ${({ theme }) => theme.defaultBorderRadius};
  padding: ${({ theme }) => theme.defaultSizes.small};
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
  gap: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const BudgetText = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
`;

export const BudgetEmphasis = styled.Text`
  color: ${({ theme }) => theme.primaryColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  font-weight: 700;
`;

export const BudgetTrack = styled.View`
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.secondaryColor};
`;

export const BudgetFill = styled.View<{ width: number }>`
  height: 8px;
  width: ${({ width }) => width}%;
  background-color: ${({ theme }) => theme.primaryColor};
`;

export const BudgetActions = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.defaultSizes.xxSmall};
  margin-top: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

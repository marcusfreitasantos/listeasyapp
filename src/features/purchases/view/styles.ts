import styled from "styled-components/native";

export const HistoryView = styled.View`
  background-color: ${({ theme }) => theme.secondaryColor};
  flex: 1;
  padding: ${({ theme }) => theme.defaultContainerSpacing};
`;

export const PurchaseCard = styled.TouchableOpacity`
  background-color: ${({ theme }) => theme.thirdColor};
  border-radius: ${({ theme }) => theme.defaultBorderRadius};
  padding: ${({ theme }) => theme.defaultSizes.small};
  margin-bottom: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const PurchaseTitle = styled.Text`
  color: ${({ theme }) => theme.primaryColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.medium};
  font-weight: 700;
`;

export const PurchaseMeta = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  margin-top: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const PurchaseDetail = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.small};
  gap: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const LimitationText = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  font-style: italic;
`;

export const ItemRow = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
`;

export const RetryWrapper = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.small};
`;

export const ReportBlock = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.small};
  gap: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const ReportTotal = styled.Text`
  color: ${({ theme }) => theme.primaryColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.medium};
  font-weight: 700;
`;

export const TabsSpacing = styled.View`
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
`;

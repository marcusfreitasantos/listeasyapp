import styled from "styled-components/native";

export const PurchaseCard = styled.TouchableOpacity`
  padding-top: ${({ theme }) => theme.defaultSizes.xSmall};
  padding-bottom: ${({ theme }) => theme.defaultSizes.xSmall};
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.thirdColor};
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
  margin-top: 2px;
`;

export const PurchaseDetail = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.xSmall};
  gap: 2px;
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

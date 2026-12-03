import styled from "styled-components/native";

export const PromoScreen = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.secondaryColor};
  padding: ${({ theme }) => theme.defaultContainerSpacing};
  justify-content: center;
`;

export const PromoTitle = styled.Text`
  color: ${({ theme }) => theme.primaryColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.large};
  font-weight: 700;
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
`;

export const PromoSubtitle = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.medium};
  margin-bottom: ${({ theme }) => theme.defaultSizes.medium};
`;

export const Benefit = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
`;

export const PromoActions = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.medium};
  gap: ${({ theme }) => theme.defaultSizes.small};
`;

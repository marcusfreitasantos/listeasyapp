import styled from "styled-components/native";

export const HistoryView = styled.View`
  background-color: ${({ theme }) => theme.secondaryColor};
  flex: 1;
  padding: ${({ theme }) => theme.defaultContainerSpacing};
`;

export const RetryWrapper = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.small};
`;

export const PageTitle = styled.Text`
  color: ${({ theme }) => theme.primaryColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.large};
  line-height: ${({ theme }) => theme.defaultSizes.large};
  font-weight: 300;
`;

export const ReportIntro = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  margin-top: ${({ theme }) => theme.defaultSizes.xxSmall};
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
`;


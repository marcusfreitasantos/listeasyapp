import styled from "styled-components/native";

export const HistoryView = styled.View`
  background-color: ${({ theme }) => theme.secondaryColor};
  flex: 1;
  padding: ${({ theme }) => theme.defaultContainerSpacing};
`;

export const RetryWrapper = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.small};
`;

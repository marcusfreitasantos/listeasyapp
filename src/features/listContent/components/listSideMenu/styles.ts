import styled from "styled-components/native";

export const Menu = styled.View`
  gap: ${({ theme }) => theme.defaultSizes.medium};
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
`;

export const MenuAction = styled.TouchableOpacity``;

export const MenuActionText = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-weight: bold;
  font-size: ${({ theme }) => theme.defaultSizes.small};
`;

export const BudgetRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.defaultSizes.small};
`;

export const BudgetLabel = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-weight: bold;
  font-size: ${({ theme }) => theme.defaultSizes.small};
  flex: 1;
`;

export const BudgetIcons = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.defaultSizes.small};
`;

export const BudgetActions = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.defaultSizes.small};
`;

export const BudgetActionSlot = styled.View`
  flex: 1;
`;

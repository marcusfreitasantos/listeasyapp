import styled from "styled-components/native";

export const PromoScreen = styled.View`
  flex: 1;
`;

export const BackgroundImage = styled.Image`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
`;

export const PromoSafeArea = styled.View`
  flex: 1;
  padding: ${({ theme }) => theme.defaultContainerSpacing};
`;

export const TopBar = styled.View`
  align-items: flex-end;
`;

export const CloseButton = styled.TouchableOpacity`
  width: 36px;
  height: 36px;
  border-radius: 18px;
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.thirdColor};
`;

export const CloseGlyph = styled.Text`
  font-size: 22px;
  line-height: 24px;
  font-weight: 300;
`;

export const PromoBody = styled.View`
  flex: 1;
  justify-content: center;
`;

export const AwardBadge = styled.View`
  width: 56px;
  height: 56px;
  border-radius: 28px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.primaryColor};
  align-self: center;
  align-items: center;
  justify-content: center;
`;

export const PromoTitle = styled.Text`
  color: ${({ theme }) => theme.primaryColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.large};
  line-height: ${({ theme }) => theme.defaultSizes.large};
  font-weight: 700;
  text-align: center;
  margin-top: ${({ theme }) => theme.defaultSizes.medium};
`;

export const PromoSubtitle = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  text-align: center;
  margin-top: ${({ theme }) => theme.defaultSizes.small};
`;

export const BenefitList = styled.View`
  margin-top: ${({ theme }) => theme.defaultSizes.medium};
  gap: ${({ theme }) => theme.defaultSizes.small};
`;

export const BenefitRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
`;

export const BenefitDot = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  margin-top: 4px;
  margin-right: ${({ theme }) => theme.defaultSizes.small};
`;

export const Benefit = styled.Text`
  flex: 1;
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
`;

export const PromoActions = styled.View`
  gap: ${({ theme }) => theme.defaultSizes.small};
  margin-bottom: ${({ theme }) => theme.defaultSizes.small};
`;

export const PrimaryButton = styled.TouchableOpacity`
  min-height: 52px;
  border-radius: 26px;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.defaultSizes.small}
    ${({ theme }) => theme.defaultSizes.medium};
`;

export const PrimaryButtonText = styled.Text`
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.medium};
  font-weight: 700;
  text-align: center;
`;

export const SkipButton = styled.TouchableOpacity`
  align-items: center;
  padding: ${({ theme }) => theme.defaultSizes.xxSmall};
`;

export const SkipText = styled.Text`
  color: ${({ theme }) => theme.textColor};
  font-family: ${({ theme }) => theme.defaultFontFamily};
  font-size: ${({ theme }) => theme.defaultSizes.small};
  text-align: center;
`;

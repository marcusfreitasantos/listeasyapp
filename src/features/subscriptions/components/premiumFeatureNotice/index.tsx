import { Button } from "@/src/components/button";
import * as S from "./styles";

type PremiumFeatureNoticeProps = {
  title: string;
  message: string;
  actionLabel: string;
  onPress: () => void;
};

export const PremiumFeatureNotice = ({
  title,
  message,
  actionLabel,
  onPress,
}: PremiumFeatureNoticeProps) => {
  return (
    <S.Notice>
      <S.NoticeTitle>{title}</S.NoticeTitle>
      <S.NoticeMessage>{message}</S.NoticeMessage>
      <Button btnText={actionLabel} onPress={onPress} />
    </S.Notice>
  );
};

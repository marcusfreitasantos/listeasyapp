import { useState } from "react";
import { useTheme } from "styled-components/native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { MonthlySpending } from "@/src/features/purchases/model/aggregateSpending";
import * as S from "./styles";

const BAR_WIDTH = 8;
const AXIS_WIDTH = 36;
const PLOT_HEIGHT = 140;
const TOP_INSET = 10;
const AXIS_MAX = 900;
const AXIS_LABELS = [0, 225, 450, 675, 900];
const CENTS_PER_UNIT = 100;

type SpendingBarChartProps = {
  months: MonthlySpending[];
  language: string;
};

const monthLabel = (month: string, language: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1)
    .toLocaleDateString(language, { month: "short" })
    .replace(".", "");
};

export const SpendingBarChart = ({
  months,
  language,
}: SpendingBarChartProps) => {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const labelHeight = 22;
  const plotWidth = Math.max(width - AXIS_WIDTH, 0);
  const slot = months.length === 0 ? 0 : plotWidth / months.length;

  const yFor = (units: number) =>
    TOP_INSET + PLOT_HEIGHT - (units / AXIS_MAX) * PLOT_HEIGHT;

  return (
    <S.ChartFrame
      testID="spending-bar-chart"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && (
        <Svg width={width} height={TOP_INSET + PLOT_HEIGHT + labelHeight}>
          {AXIS_LABELS.map((value) => {
            const y = yFor(value);
            return (
              <Line
                key={value}
                x1={AXIS_WIDTH}
                x2={width}
                y1={y}
                y2={y}
                stroke={theme.fourthColor}
                strokeWidth={1}
                strokeDasharray="4 3"
              />
            );
          })}
          {AXIS_LABELS.map((value) => (
            <SvgText
              key={`label-${value}`}
              x={AXIS_WIDTH - 6}
              y={yFor(value) + 4}
              fill={theme.textColor}
              fontSize={11}
              textAnchor="end"
            >
              {value}
            </SvgText>
          ))}
          {months.map((month, index) => {
            const units = Math.min(
              Math.max(month.total / CENTS_PER_UNIT, 0),
              AXIS_MAX,
            );
            const barHeight = (units / AXIS_MAX) * PLOT_HEIGHT;
            const x = AXIS_WIDTH + slot * index + (slot - BAR_WIDTH) / 2;
            return (
              <Rect
                key={month.month}
                x={x}
                y={yFor(units)}
                width={BAR_WIDTH}
                height={barHeight}
                fill={theme.primaryColor}
              />
            );
          })}
          {months.map((month, index) => (
            <SvgText
              key={`month-${month.month}`}
              x={AXIS_WIDTH + slot * index + slot / 2}
              y={TOP_INSET + PLOT_HEIGHT + 16}
              fill={theme.textColor}
              fontSize={11}
              textAnchor="middle"
            >
              {monthLabel(month.month, language)}
            </SvgText>
          ))}
        </Svg>
      )}
    </S.ChartFrame>
  );
};

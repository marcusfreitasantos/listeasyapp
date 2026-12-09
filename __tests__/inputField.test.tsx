import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";
import { darkTheme } from "@/src/global/theme";
import { InputField } from "@/src/components/inputField";

jest.mock("@expo/vector-icons/Feather", () => {
  const React = require("react");
  const { Pressable } = require("react-native");

  return ({ name, testID, onPress }: any) => (
    <Pressable testID={testID ?? name} onPress={onPress} />
  );
});

describe("InputField", () => {
  it("shows the placeholder and icon", async () => {
    const { getByPlaceholderText, getByTestId } = await render(
      <ThemeProvider theme={darkTheme}>
        <InputField
          iconName="user"
          placeholder="Name"
          value=""
          onChangeText={jest.fn()}
        />
      </ThemeProvider>,
    );

    expect(getByPlaceholderText("Name")).toBeTruthy();
    expect(getByTestId("user")).toBeTruthy();
  });

  it("toggles secure text entry when eye icon is pressed", async () => {
    const { getByTestId, queryByTestId } = await render(
      <ThemeProvider theme={darkTheme}>
        <InputField
          iconName="lock"
          placeholder="Password"
          secureTextEntry
          value=""
          onChangeText={jest.fn()}
        />
      </ThemeProvider>,
    );

    expect(getByTestId("eye")).toBeTruthy();

    fireEvent.press(getByTestId("eye"));

    await waitFor(() => {
      expect(queryByTestId("eye")).toBeNull();
      expect(getByTestId("eye-off")).toBeTruthy();
    });
  });
});

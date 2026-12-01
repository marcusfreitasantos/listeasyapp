import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";
import { darkTheme } from "@/src/global/theme";
import { DynamicForm, DynamicFormFiedls } from "@/src/components/dynamicForm";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock("@expo/vector-icons/Feather", () => {
  const React = require("react");
  const { Pressable } = require("react-native");

  return ({ name, testID, onPress }: any) => (
    <Pressable testID={testID ?? name} onPress={onPress} />
  );
});

describe("DynamicForm", () => {
  const baseFields: DynamicFormFiedls[] = [
    {
      fieldName: "name",
      iconName: "user",
      placeholder: "Name",
      validationRules: { required: true },
    },
  ];

  it("renders the form title and submit button", async () => {
    const { getByText } = await render(
      <ThemeProvider theme={darkTheme}>
        <DynamicForm
          formTitle="My Form"
          submitBtnText="Submit"
          formFields={baseFields}
          handleFormData={jest.fn()}
        />
      </ThemeProvider>,
    );

    expect(getByText("My Form")).toBeTruthy();
    expect(getByText("Submit")).toBeTruthy();
  });

  it("shows validation error when required field is empty", async () => {
    const handleFormData = jest.fn();

    const { getByText } = await render(
      <ThemeProvider theme={darkTheme}>
        <DynamicForm
          submitBtnText="Submit"
          formFields={baseFields}
          handleFormData={handleFormData}
        />
      </ThemeProvider>,
    );

    await fireEvent.press(getByText("Submit"));

    await waitFor(() => {
      expect(getByText("required_field")).toBeTruthy();
      expect(handleFormData).not.toHaveBeenCalled();
    });
  });

  it("submits values when form is valid", async () => {
    const handleFormData = jest.fn();

    const { getByPlaceholderText, getByText } = await render(
      <ThemeProvider theme={darkTheme}>
        <DynamicForm
          submitBtnText="Submit"
          formFields={baseFields}
          handleFormData={handleFormData}
        />
      </ThemeProvider>,
    );

    await fireEvent.changeText(getByPlaceholderText("Name"), "John Doe");
    await fireEvent.press(getByText("Submit"));

    await waitFor(() => {
      expect(handleFormData).toHaveBeenCalledWith({ name: "John Doe" });
    });
  });

  it("sanitizes numeric input values", async () => {
    const numericFields: DynamicFormFiedls[] = [
      {
        fieldName: "price",
        iconName: "dollar-sign",
        placeholder: "Price",
        keyboardType: "numeric",
        validationRules: { required: false },
      },
    ];

    const { getByPlaceholderText } = await render(
      <ThemeProvider theme={darkTheme}>
        <DynamicForm
          submitBtnText="Submit"
          formFields={numericFields}
          handleFormData={jest.fn()}
        />
      </ThemeProvider>,
    );

    await fireEvent.changeText(getByPlaceholderText("Price"), "a1,2..3");

    expect(getByPlaceholderText("Price").props.value).toBe("12.3");
  });
});

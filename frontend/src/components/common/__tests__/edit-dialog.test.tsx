import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { EditDialog } from "../edit-dialog";

const basicFields: any = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "age", label: "Age", type: "number", min: 18 },
];

describe("EditDialog", () => {
  it("renders title, description and fields with defaults", () => {
    const onOpenChange = jest.fn();
    const mutation: any = {
      mutate: jest.fn(),
      isPending: false,
      isSuccess: false,
    };

    render(
      <EditDialog
        open={true}
        onOpenChange={onOpenChange}
        fields={basicFields}
        initialData={null}
        mutation={mutation}
        title="Edit Item"
        description="Please edit the item"
      />
    );

    // Title and description
    expect(screen.getByText("Edit Item")).toBeInTheDocument();
    expect(screen.getByText("Please edit the item")).toBeInTheDocument();

    // Fields rendered
    const nameInput = screen.getByLabelText("Name") as HTMLInputElement;
    const ageInput = screen.getByLabelText("Age") as HTMLInputElement;
    expect(nameInput).toBeInTheDocument();
    expect(ageInput).toBeInTheDocument();

    // Number field default uses min
    expect(ageInput.value).toBe("18");
  });

  it("disables inputs and shows loader when mutation is pending", () => {
    const onOpenChange = jest.fn();
    const mutation: any = {
      mutate: jest.fn(),
      isPending: true,
      isSuccess: false,
    };

    render(
      <EditDialog
        open={true}
        onOpenChange={onOpenChange}
        fields={basicFields}
        initialData={null}
        mutation={mutation}
        title="Edit Item"
      />
    );

    const nameInput = screen.getByLabelText("Name") as HTMLInputElement;
    const saveButton = screen.getByRole("button", { name: /saving/i });

    expect(nameInput).toBeDisabled();
    // Loader displayed inside button when pending (Loader2 has animate-spin class)
    const spinner = document.querySelector("svg.animate-spin");
    expect(spinner).toBeTruthy();
    expect(saveButton).toBeDisabled();
  });

  it("calls mutate with form data on submit and closes when isSuccess true", () => {
    const onOpenChange = jest.fn();
    const mutate = jest.fn();

    // Start with not pending and not success; we'll assert mutate called
    const mutation: any = { mutate, isPending: false, isSuccess: false };

    const { rerender } = render(
      <EditDialog
        open={true}
        onOpenChange={onOpenChange}
        fields={basicFields}
        initialData={{ name: "Bob", age: 30 }}
        mutation={mutation}
        title="Edit Item"
      />
    );

    const nameInput = screen.getByLabelText("Name") as HTMLInputElement;
    const saveButton = screen.getByRole("button", { name: /save/i });

    // change name and submit
    fireEvent.change(nameInput, { target: { value: "Bobby" } });
    fireEvent.click(saveButton);

    expect(mutate).toHaveBeenCalledWith({ name: "Bobby", age: 30 });

    // Simulate mutation success -> dialog should close (onOpenChange(false))
    const mutationSuccess: any = { mutate, isPending: false, isSuccess: true };
    rerender(
      <EditDialog
        open={true}
        onOpenChange={onOpenChange}
        fields={basicFields}
        initialData={{ name: "Bobby", age: 30 }}
        mutation={mutationSuccess}
        title="Edit Item"
      />
    );

    // Effect should call onOpenChange(false)
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders a textarea when field.type is textarea", () => {
    const onOpenChange = jest.fn();
    const mutation: any = {
      mutate: jest.fn(),
      isPending: false,
      isSuccess: false,
    };
    const fields: any = [{ name: "bio", label: "Bio", type: "textarea" }];

    render(
      <EditDialog
        open={true}
        onOpenChange={onOpenChange}
        fields={fields}
        initialData={null}
        mutation={mutation}
        title="Edit Bio"
      />
    );

    const bio = screen.getByLabelText("Bio");
    expect(bio.tagName.toLowerCase()).toBe("textarea");
  });

  it("parses number inputs and passes a number to mutate", () => {
    const onOpenChange = jest.fn();
    const mutate = jest.fn();
    const fields: any = [
      { name: "age", label: "Age", type: "number", min: 18 },
    ];
    const mutation: any = { mutate, isPending: false, isSuccess: false };

    render(
      <EditDialog
        open={true}
        onOpenChange={onOpenChange}
        fields={fields}
        initialData={{ age: 18 } as any}
        mutation={mutation}
        title="Edit Age"
      />
    );

    const ageInput = screen.getByLabelText("Age") as HTMLInputElement;
    fireEvent.change(ageInput, { target: { value: "27" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    expect(mutate).toHaveBeenCalledWith(expect.objectContaining({ age: 27 }));
  });

  it("calls onOpenChange(false) when Cancel is clicked", () => {
    const onOpenChange = jest.fn();
    const mutation: any = {
      mutate: jest.fn(),
      isPending: false,
      isSuccess: false,
    };

    render(
      <EditDialog
        open={true}
        onOpenChange={onOpenChange}
        fields={basicFields}
        initialData={null}
        mutation={mutation}
        title="Edit Item"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BookingFeedbackDialog } from "@/components/dashboard/booking-feedback-dialog";

const replaceMock = vi.fn();
const pathnameMock = "/dashboard";
let queryStringMock = "booking=success&message=Custom+success+message&view=booking";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => pathnameMock,
  useSearchParams: () => new URLSearchParams(queryStringMock),
}));

describe("BookingFeedbackDialog", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    queryStringMock = "booking=success&message=Custom+success+message&view=booking";
  });

  it("renders when booking query equals success", () => {
    render(<BookingFeedbackDialog />);
    expect(screen.getByText("Booking Submitted")).toBeInTheDocument();
    expect(screen.getByText("Custom success message")).toBeInTheDocument();
  });

  it("removes booking params when user closes the dialog", () => {
    render(<BookingFeedbackDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Okay" }));
    expect(replaceMock).toHaveBeenCalledWith("/dashboard?view=booking");
  });

  it("does not render when booking state is not success", () => {
    queryStringMock = "booking=error";
    render(<BookingFeedbackDialog />);
    expect(screen.queryByText("Booking Submitted")).not.toBeInTheDocument();
  });
});

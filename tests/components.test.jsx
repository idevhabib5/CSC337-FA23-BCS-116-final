import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { BookingForm } from "../client";
import { Card } from "../card";
import { rooms } from "../rooms";
test("Empty booking shows validation without submitting", () => {
  const save = jest.fn();
  render(<BookingForm save={save} busy={false} />);
  fireEvent.submit(screen.getByText("Book room").closest("form"));
  expect(screen.getByRole("alert")).toHaveTextContent("Choose a room");
  expect(save).not.toHaveBeenCalled();
});
test("Room card shows capacity and opens the correct room", () => {
  render(<Card r={rooms[0]} />);
  expect(screen.getByRole("link")).toHaveAttribute("href", "/resources/1");
  expect(screen.getByText(/6 seats/)).toBeVisible();
});

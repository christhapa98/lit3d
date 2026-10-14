import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { Order } from "@/core/commerce/types";
import messages from "../../../../messages/en.json";
import { OrderProgress } from "@/modules/orders/components/order-progress";
afterEach(cleanup);
describe("Customer production progress", () => { it("shows dated status events and ready date without internal production notes", () => { const order = { production: { readyDate: "2026-10-20", note: "Private operator note" }, events: [{ id: 1, at: "2026-10-12T12:00:00Z", status: "printing", payment_status: "paid", note: "" }] } as Order; render(<NextIntlClientProvider locale="en" messages={messages}><OrderProgress order={order} /></NextIntlClientProvider>); expect(screen.getByText("Printing · Paid")).toBeTruthy(); expect(screen.getByText(/2026-10-20/)).toBeTruthy(); expect(screen.queryByText("Private operator note")).toBeNull(); }); });

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { SettingsForm } from "@/modules/studio/components/settings-form";
afterEach(cleanup);
const t = messages.Commerce;
const settings = { approvedModelIds: ["528764"], pricing: { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 }, business: { name: "Studio", email: "studio@lit3d.test", address: "Kathmandu" } };
function setup() {
  const onSave = vi.fn();
  render(<NextIntlClientProvider locale="en" messages={messages}><SettingsForm settings={settings} onSave={onSave} pending={false} /></NextIntlClientProvider>);
  fireEvent.click(screen.getByText(t.addStudioProfile));
  return onSave;
}
function fill(modelId: string) {
  for (const [label, value] of [[t.modelId, modelId], [t.studioProfileTitle, "0.2 mm"], [t.studioGrams, "412.5"], [t.studioHours, "7.5"]]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
const save = () => fireEvent.click(screen.getByRole("button", { name: messages.Store.saveSettings }));

describe("Studio profile editor", () => {
  it("saves the entered slicer measurements", async () => {
    const onSave = setup(); fill("528764"); save();
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave.mock.calls[0][0].studioProfiles).toEqual([{ id: expect.stringMatching(/^9\d{11}$/), modelId: "528764", title: "0.2 mm", material: "PLA", printer: "", grams: 412.5, hours: 7.5 }]);
  });
  it("explains that the model needs approval first", async () => {
    const onSave = setup(); fill("999"); save();
    expect(await screen.findByText(messages.AdminHelp.studioModelError)).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });
  it("removes a profile", () => {
    setup(); fireEvent.click(screen.getByText(t.removeStudioProfile));
    expect(screen.queryByLabelText(t.studioGrams)).toBeNull();
  });
});

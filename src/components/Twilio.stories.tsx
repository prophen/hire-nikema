import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { companies } from "../data/companies";
import { profile as baseProfile } from "../data/profile";
import { Hero } from "./Hero";
import { GameConsole } from "./GameConsole";
import { RoleFitChecker } from "./RoleFitChecker";
import { AskNikema } from "./AskNikema";

const company = companies.find((item) => item.slug === "twilio")!;
const profile = {
  ...baseProfile,
  status: company.status ?? baseProfile.status,
  headline: company.headline ?? baseProfile.headline,
  summary: company.summary ?? baseProfile.summary,
  video: company.video ?? baseProfile.video,
};
const answer = "Nikema built an AI guide for this site using Twilio Voice and ConversationRelay. She also built Talk to the Book, where people dictate memories and turn them into draft chapters.";
const meta = {
  title: "Companies/Twilio",
  parameters: {
    chromatic: { viewports: [390, 1280] },
    layout: "padded",
  },
  beforeEach: () => {
    const previousTheme = document.body.getAttribute("data-theme");
    const originalFetch = globalThis.fetch;
    document.body.dataset.theme = "twilio";
    // Every request in these review stories stays local, including voice tokens.
    globalThis.fetch = async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.endsWith("/health")) return Response.json({ chat: true, voice: true });
      if (url.endsWith("/chat")) return Response.json({ answer });
      return Response.json({ error: "Provider calls disabled in visual review." }, { status: 503 });
    };
    return () => {
      globalThis.fetch = originalFetch;
      if (previousTheme === null) document.body.removeAttribute("data-theme");
      else document.body.setAttribute("data-theme", previousTheme);
    };
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const HeroDesktop: Story = {
  render: () => <Hero profile={profile} companyNote={company} frozen />,
};
export const HeroMobile: Story = {
  ...HeroDesktop,
  decorators: [(Story) => <div style={{ maxWidth: 358 }}><Story /></div>],
  parameters: { chromatic: { viewports: [390] } },
};
export const Game: Story = {
  render: () => <GameConsole profile={profile} company={company} frozen />,
};
export const FitCheck: Story = {
  render: () => <RoleFitChecker initialText={company.jobDescription} />,
};
export const Chat: Story = {
  render: () => <AskNikema endpoint="https://storybook.invalid" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const question = canvas.getByRole("button", { name: "What has Nikema built with AI?" });
    await waitFor(() => expect(question).toBeEnabled());
    await userEvent.click(question);
    await expect(await canvas.findByText(answer)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "What has Nikema built with AI?" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Which project should I explore first?" })).toBeVisible();
  },
};
export const VoiceReady: Story = {
  render: () => <AskNikema endpoint="https://storybook.invalid" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Voice" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Talk to my AI guide" })).toBeEnabled());
    await expect(canvas.getByText("Ready when you are.")).toBeVisible();
  },
};
export const VoiceUnavailable: Story = {
  ...VoiceReady,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Voice" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Talk to my AI guide" })).toBeEnabled());
    await userEvent.click(canvas.getByRole("button", { name: "Talk to my AI guide" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Voice is unavailable right now. Please try typed chat.");
  },
};

/** Includes the handoff below the hero so its spacing can be reviewed in context. */
export const HeroToProfile: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <main className="page">
    <Hero profile={profile} companyNote={company} frozen />
    <div id="profile" className="profile-intro" tabIndex={-1}>
      <h2>The full profile</h2>
      <p>Everything in the room, no controller required.</p>
    </div>
  </main>,
};

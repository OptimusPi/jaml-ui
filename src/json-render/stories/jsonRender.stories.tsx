import type { Meta, StoryObj } from "@storybook/react-vite";
import { JimboJsonRenderer } from "../JimboJsonRenderer.js";
import type { JsonNode } from "../engine.js";

const meta: Meta<typeof JimboJsonRenderer> = {
  title: "Apps/JSON Render",
  component: JimboJsonRenderer,
  parameters: {
    layout: "fullscreen",
    storyPad: false,
  },
  globals: {
    viewport: { value: "mcp", isRotated: false },
  },
};

export default meta;
type Story = StoryObj<typeof JimboJsonRenderer>;

const shopSpec: JsonNode = {
  type: "Panel",
  props: { title: "AI Generated Ante 1 Shop", tone: "gold" },
  children: [
    {
      type: "Stack",
      props: { gap: "md" },
      children: [
        { type: "Badge", props: { text: "Ante 1 · Shop Roll #1", tone: "orange" } },
        {
          type: "Grid",
          props: { columns: 2, gap: "sm" },
          children: [
            { type: "JamlGameCard", props: { card: { name: "WeeJoker" }, type: "joker" } },
            { type: "JamlGameCard", props: { card: { name: "Hack" }, type: "joker" } },
          ],
        },
        { type: "Text", props: { text: "Mult: +80 Chips", tone: "green" } },
      ],
    },
  ],
};

export const AiGeneratedShop: Story = {
  args: {
    spec: shopSpec,
  },
};

const candidateListSpec: JsonNode = {
  type: "Panel",
  props: { title: "AI Curated Top Candidates", tone: "blue" },
  children: [
    {
      type: "Stack",
      props: { gap: "sm" },
      children: [
        { type: "SeedCard", props: { seed: "18Z47K9Q", score: 245 } },
        { type: "SeedCard", props: { seed: "99CLOUD9", score: 190 } },
        { type: "SeedCard", props: { seed: "BLU3PRNT", score: 165 } },
      ],
    },
  ],
};

export const AiCuratedCandidates: Story = {
  args: {
    spec: candidateListSpec,
  },
};

import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: [
    "../src/**/*.mdx",
    "../src/json-render/**/*.stories.tsx",
    "../src/ui/**/*.stories.tsx",
    "../src/components/!(Badge|Button|Cycle|DeckStakePicker|Dialog|Panel|Select|Slider|Switch|Tabs|TextField|Tooltip).stories.tsx",
    "../src/components/jamlMap/*.stories.tsx",
  ],
  addons: ["@storybook/addon-docs"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;

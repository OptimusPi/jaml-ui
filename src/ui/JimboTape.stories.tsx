import type { Meta, StoryObj } from '@storybook/react-vite';
import { JimboTape, JimboTapeCell } from './JimboTape.js';

const meta = {
  title: 'Primitives/JimboTape',
  component: JimboTape,
} satisfies Meta<typeof JimboTape>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Streams: Story = {
  render: () => (
    <>
      <JimboTape>
        {Array.from({ length: 48 }, (_, i) => (
          <JimboTapeCell key={i} value={i % 3 === 0} title={`roll ${i}`} />
        ))}
      </JimboTape>
      <JimboTape>
        {Array.from({ length: 24 }, (_, i) => (
          <JimboTapeCell key={i} value={i % 7} title={`roll ${i}`} />
        ))}
      </JimboTape>
    </>
  ),
};

// Shared semantic colors used across multiple components. One-off tones live beside their component styles.
const ink = '#140D0A';
const primary = '#D28A4C';
const foreground = '#F5F1EB';

export const colors = {
  ink,
  canvas: ink,
  foreground,
  primary: {
    DEFAULT: primary,
    light: '#DD9A5F',
  },
  ring: primary,
  surface: {
    DEFAULT: '#241612',
    dark: '#38220F',
  },
  border: { DEFAULT: '#3F2319', soft: '#55321F' },
  copy: { secondary: '#CFB28C' },
};

export const fontFamily = {
  mono: ['Roboto Mono', 'ui-monospace', 'monospace'],
};

function typeStyle(size, weight, lineHeight) {
  return [
    `${size / 16}rem`,
    { fontWeight: String(weight), lineHeight: lineHeight ? `${lineHeight / 16}rem` : 'normal' },
  ];
}

export const fontSize = {
  'display-43-bold': typeStyle(43, 700, 70),
  'display-32-bold': typeStyle(32, 700),

  'heading-28-bold': typeStyle(28, 700),
  'heading-26-bold': typeStyle(26, 700, 32),
  'heading-24-bold': typeStyle(24, 700),

  'title-23-bold': typeStyle(23, 700, 16),
  'title-22-bold': typeStyle(22, 700, 16),
  'title-22-regular': typeStyle(22, 400, 29),
  'title-21-regular': typeStyle(21, 400, 16),
  'title-20-regular': typeStyle(20, 400, 28),
  'title-20-medium': typeStyle(20, 500, 16),
  'title-20-bold': typeStyle(20, 700, 16),

  'body-large-19-bold': typeStyle(19, 700, 29),
  'body-large-18-bold-16': typeStyle(18, 700, 16),
  'body-large-18-regular': typeStyle(18, 400, 16),
  'body-large-18-light': typeStyle(18, 300, 16),
  'body-large-18-bold-24': typeStyle(18, 700, 24),
  'body-large-18-medium': typeStyle(18, 500, 25),
  'body-large-17-bold': typeStyle(17, 700, 16),
  'body-large-17-regular-16': typeStyle(17, 400, 16),
  'body-large-17-regular-24': typeStyle(17, 400, 24),
  'body-large-16-bold-auto': typeStyle(16, 700),
  'body-large-16-regular-auto': typeStyle(16, 400),
  'body-large-16-medium-auto': typeStyle(16, 500),
  'body-large-16-bold-20': typeStyle(16, 700, 20),
  'body-large-16-regular-16': typeStyle(16, 400, 16),
  'body-large-16-medium-16': typeStyle(16, 500, 16),
  'body-large-16-bold-16': typeStyle(16, 700, 16),
  'body-large-16-regular-22': typeStyle(16, 400, 22),

  'body-15-medium': typeStyle(15, 500, 16),
  'body-15-regular-auto': typeStyle(15, 400),
  'body-15-regular-40': typeStyle(15, 400, 40),
  'body-15-bold-40': typeStyle(15, 700, 40),
  'body-15-bold-16': typeStyle(15, 700, 16),
  'body-15-regular-15': typeStyle(15, 400, 15),
  'body-15-regular-45': typeStyle(15, 400, 45),
  'body-15-bold-15': typeStyle(15, 700, 15),
  'body-14-bold-auto': typeStyle(14, 700),
  'body-14-medium-16': typeStyle(14, 500, 16),
  'body-14-regular-24': typeStyle(14, 400, 24),
  'body-14-medium-16-ls-0': typeStyle(14, 500, 16),
  'body-14-regular-22': typeStyle(14, 400, 22),
  'body-14-medium-20': typeStyle(14, 500, 20),
  'body-14-regular-30': typeStyle(14, 400, 30),
  'body-14-regular-16': typeStyle(14, 400, 16),
  'body-14-bold-24': typeStyle(14, 700, 24),
  'body-14-bold-20': typeStyle(14, 700, 20),
  'body-14-bold-16': typeStyle(14, 700, 16),
  'body-14-regular-15': typeStyle(14, 400, 15),
  'body-14-bold-auto-ls-0': typeStyle(14, 700),

  'caption-13-regular-22': typeStyle(13, 400, 22),
  'caption-13-regular-16': typeStyle(13, 400, 16),
  'caption-13-medium': typeStyle(13, 500, 16),
  'caption-12-regular-16': typeStyle(12, 400, 16),
  'caption-12-regular-18': typeStyle(12, 400, 18),
  'caption-12-bold': typeStyle(12, 700, 14),

  'tiny-11-medium': typeStyle(11, 500, 16),
  'tiny-10-medium': typeStyle(10, 500),
  'tiny-9-bold': typeStyle(9, 700),
};

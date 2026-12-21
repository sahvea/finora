import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    apple: {
      ...minimal2023Preset.apple,
      padding: 0.05,
      resizeOptions: { background: '#ffffff' },
    },
  },
  images: ['public/favicon.svg'],
});

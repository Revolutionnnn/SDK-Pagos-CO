import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'gateways/wompi/index': 'src/gateways/wompi/index.ts',
    'gateways/epayco/index': 'src/gateways/epayco/index.ts',
    'gateways/payu/index': 'src/gateways/payu/index.ts',
    'gateways/mercadopago/index': 'src/gateways/mercadopago/index.ts',
    'gateways/bold/index': 'src/gateways/bold/index.ts',
  },
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
  minify: false,
});

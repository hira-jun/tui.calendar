import commonjs from '@rollup/plugin-commonjs';
import react from '@vitejs/plugin-react';
import * as path from 'path';
import type { UserConfig, UserConfigExport } from 'vite';
import { defineConfig } from 'vite';

const commonConfig: UserConfigExport = {
  plugins: [
    react({
      include: '**/*.tsx',
    }),
  ],
};

export default defineConfig(({ command, mode }) => {
  // for dev config
  if (command === 'serve') {
    return {
      ...commonConfig,
      server: {
        open: '/example/index.html',
      },
    };
  }

  // for build config
  const shouldMinify = mode.includes('minify');
  // Use VITE_ESM=1 env var instead of --mode esm so that mode stays 'production'
  // and @vitejs/plugin-react uses the production JSX transform (jsx, not jsxDEV).
  const isESM = process.env.VITE_ESM === '1' || mode.includes('esm');
  const isIE11 = mode.includes('ie11');

  const filenameBase = `toastui-react-calendar${isIE11 ? '.ie11' : ''}${
    shouldMinify ? '.min' : ''
  }`;

  const buildConfig: UserConfig = {
    ...commonConfig,
    build: {
      emptyOutDir: false,
      lib: {
        entry: path.resolve(__dirname, 'src/index.tsx'),
        name: 'tui.ReactCalendar',
        formats: isESM ? ['es'] : ['umd'],
        fileName: (format) => `${filenameBase}${format === 'es' ? '.m' : '.'}js`,
      },
      rollupOptions: {
        external: [
          'react',
          'react-dom',
          'react/jsx-runtime',
          'react/jsx-dev-runtime',
          '@toast-ui/calendar',
        ],
        output: {
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'ReactJSXRuntime',
            'react/jsx-dev-runtime': 'ReactJSXDevRuntime',
            '@toast-ui/calendar': 'tui.Calendar',
          },
        },
      },
      minify: shouldMinify ? 'esbuild' : false,
    },
  };

  if (isIE11) {
    Object.assign(buildConfig, {
      resolve: {
        alias: {
          '@toast-ui/calendar': '@toast-ui/calendar/ie11',
        },
      },
    });
    buildConfig.plugins.push(
      commonjs({
        transformMixedEsModules: true,
      })
    );
  }

  return buildConfig;
});

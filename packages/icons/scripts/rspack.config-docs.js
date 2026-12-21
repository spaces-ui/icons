import * as fs from 'node:fs';
import * as path from 'node:path';
import { rspack } from '@rspack/core';

const iconsMap = fs.readFileSync(path.resolve(process.cwd(), 'dist/icons-map.json'), {
  encoding: 'utf-8',
});

const docsConfig = {
  mode: 'production',
  entry: './src/docs/docs.js',
  output: {
    path: path.resolve(process.cwd(), 'docs'),
  },
  module: {
    rules: [
      {
        test: /\.js/,
        exclude: /node_modules/,
        use: [
          {
            loader: 'builtin:swc-loader',
            options: {
              jsc: {
                externalHelpers: true,
                parser: {
                  syntax: 'ecmascript',
                  jsx: true,
                },
                transform: {
                  react: {
                    runtime: 'automatic',
                  },
                },
                target: 'es2020',
              },
            },
          },
        ],
      },
      {
        test: /\.css$/i,
        type: 'css/auto',
      },
    ],
  },
  plugins: [
    new rspack.HtmlRspackPlugin({
      template: './src/docs/docs.html',
      title: 'Spaces Icons',
      hash: true,
      scriptLoading: 'blocking',
    }),
    new rspack.DefinePlugin({
      'window.ICONS': iconsMap,
    }),
  ],
};

/** Single-file ESM build used by the Spaces UI documentation site; React comes from an import map. */
const esmConfig = {
  mode: 'production',
  entry: './dist/index.js',
  output: {
    path: path.resolve(process.cwd(), 'docs/esm'),
    filename: 'index.js',
    module: true,
    library: { type: 'module' },
  },
  externalsType: 'module',
  externals: ['react', 'react/jsx-runtime'],
  performance: { hints: false },
  plugins: [new rspack.CopyRspackPlugin({ patterns: ['src/deprecated.json'] })],
};

export default [docsConfig, esmConfig];

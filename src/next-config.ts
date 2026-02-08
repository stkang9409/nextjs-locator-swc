/**
 * Convenience wrapper for next.config.js that adds the
 * nextjs-locator Babel plugin for compile-time source injection.
 *
 * Usage:
 *   const { withLocator } = require('nextjs-locator-swc');
 *   module.exports = withLocator({ ...nextConfig });
 */

import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface WithLocatorOptions {
  /** Only enable in development mode. Default: true */
  devOnly?: boolean;
  /** Custom attribute name. Default: 'data-locator-source' */
  attribute?: string;
}

export function withLocator(
  nextConfig: Record<string, any> = {},
  options: WithLocatorOptions = {},
): Record<string, any> {
  const devOnly = options.devOnly ?? true;

  return {
    ...nextConfig,
    webpack(config: any, context: any) {
      // Only inject in development (or if devOnly is false)
      if (!devOnly || context.dev) {
        // Resolve the babel-plugin path relative to this file
        const currentDir = dirname(fileURLToPath(import.meta.url));
        const pluginPath = resolve(currentDir, 'babel-plugin');

        config.module?.rules?.push({
          test: /\.(tsx|jsx)$/,
          exclude: /node_modules/,
          use: [
            {
              loader: 'babel-loader',
              options: {
                plugins: [
                  [pluginPath, { attribute: options.attribute }],
                ],
                presets: [],
              },
            },
          ],
        });
      }

      // Chain existing webpack config
      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, context);
      }
      return config;
    },
  };
}

/**
 * Babel plugin that injects `data-locator-source="filepath:line:col"`
 * into every JSX opening element at compile time.
 *
 * When these attributes are present, nextjs-locator reads them directly
 * instead of doing runtime source map resolution — making clicks instant.
 *
 * Usage in babel.config.js:
 *   plugins: [require('nextjs-locator-swc/babel-plugin')]
 *
 * Or via the Next.js config wrapper:
 *   const { withLocator } = require('nextjs-locator-swc');
 *   module.exports = withLocator({ ...nextConfig });
 */

import type { PluginObj, types as BabelTypes } from '@babel/core';

interface PluginOptions {
  /** Attribute name to inject. Default: 'data-locator-source' */
  attribute?: string;
}

export default function locatorBabelPlugin(
  { types: t }: { types: typeof BabelTypes },
  options: PluginOptions = {},
): PluginObj {
  const attribute = options.attribute ?? 'data-locator-source';

  return {
    name: 'nextjs-locator-source',
    visitor: {
      JSXOpeningElement(path, state) {
        // Skip if attribute already exists
        const existing = path.node.attributes.find(
          (attr) =>
            t.isJSXAttribute(attr) &&
            t.isJSXIdentifier(attr.name) &&
            attr.name.name === attribute,
        );
        if (existing) return;

        // Skip fragments (<> or React.Fragment)
        if (t.isJSXIdentifier(path.node.name) && path.node.name.name === '') {
          return;
        }

        // Get source location
        const filename = (state as any).filename as string | undefined;
        const loc = path.node.loc?.start;

        if (!filename || !loc) return;

        // Build attribute value: "filepath:line:col"
        const value = `${filename}:${loc.line}:${loc.column}`;

        path.node.attributes.push(
          t.jsxAttribute(
            t.jsxIdentifier(attribute),
            t.stringLiteral(value),
          ),
        );
      },
    },
  };
}

# Spaces Icons

A set of SVG icons provided as React components, part of [Spaces UI](https://github.com/spaces-ui/ui).

[Українська версія](README.uk.md) · [Icon catalog](https://spaces-ui.github.io/icons/)

| Package                                              | Description                                              |
| ---------------------------------------------------- | -------------------------------------------------------- |
| [`@spaces-ui/icons`](packages/icons)                 | The icons themselves                                     |
| [`@spaces-ui/icons-sprite`](packages/icons-sprite)   | Runtime SVG sprite used by the icon components           |
| [`@spaces-ui/icons-scripts`](packages/icons-scripts) | Build tooling that turns SVG files into React components |

## Usage

```sh
npm i @spaces-ui/icons
```

```tsx
import { Icon24Add, Icon28SettingsOutline } from '@spaces-ui/icons';

<Icon24Add />
<Icon28SettingsOutline width={20} height={20} fill="currentColor" />
```

Icon names follow the pattern `Icon<size><Name>`, built from the SVG file
`packages/icons/src/svg/<size>/<name>_<size>.svg`.

## Adding icons

Put optimized SVG files into `packages/icons/src/svg/<size>/` and run:

```sh
yarn install
yarn build
```

## Differences from the upstream icon set

Compared to the icon set it was forked from, brand logos of one social network
and its services, its product marks, icons with the ruble sign and state symbols
were removed (124 files), as well as two store buttons with Russian text.

## License

MIT, see [LICENSE](LICENSE).

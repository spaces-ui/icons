# Spaces Icons

Набір SVG-іконок у вигляді React-компонентів, частина [Spaces UI](https://github.com/spaces-ui/ui).

[English version](README.md) · [Каталог іконок](https://spaces-ui.github.io/icons/)

| Пакет                                                | Опис                                                        |
| ---------------------------------------------------- | ----------------------------------------------------------- |
| [`@spaces-ui/icons`](packages/icons)                 | Самі іконки                                                 |
| [`@spaces-ui/icons-sprite`](packages/icons-sprite)   | SVG-спрайт, який використовують компоненти іконок           |
| [`@spaces-ui/icons-scripts`](packages/icons-scripts) | Інструменти збірки, що перетворюють SVG на React-компоненти |

## Використання

```sh
npm i @spaces-ui/icons
```

```tsx
import { Icon24Add, Icon28SettingsOutline } from '@spaces-ui/icons';

<Icon24Add />
<Icon28SettingsOutline width={20} height={20} fill="currentColor" />
```

Назви іконок мають вигляд `Icon<розмір><Назва>` і утворюються з SVG-файлу
`packages/icons/src/svg/<розмір>/<назва>_<розмір>.svg`.

## Додавання іконок

Покладіть оптимізовані SVG-файли в `packages/icons/src/svg/<розмір>/` і виконайте:

```sh
yarn install
yarn build
```

## Відмінності від оригінального набору

Порівняно з набором, від якого зроблено форк, прибрано логотипи однієї соцмережі
та її сервісів, її продуктові знаки, іконки зі знаком рубля та державну символіку (124 файли), а також дві кнопки магазинів із російським текстом.

## Ліцензія

MIT, див. [LICENSE](LICENSE).

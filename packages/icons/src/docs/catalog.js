import * as allIcons from '../../dist/index.js';
import { aliases } from './aliases.js';

/** Sizes to show on a card first when no size is chosen. */
const PREFERRED_SIZES = ['28', '24', '32', '36', '20', '48', '56', '16', '12'];

function createCatalog(iconsMap) {
  const groups = new Map();

  for (const { id, dirname, componentName, deprecated } of iconsMap) {
    if (deprecated) {
      continue;
    }
    if (!groups.has(id)) {
      const words = id.split('_');
      groups.set(id, {
        id,
        isOutline: words.includes('outline'),
        searchText: [id, ...words.flatMap((word) => aliases[word] ?? [])].join(' ').toLowerCase(),
        icons: {},
      });
    }
    groups.get(id).icons[dirname] = {
      size: dirname,
      componentName,
      // biome-ignore lint/performance/noDynamicNamespaceImportAccess: componentName comes from data
      Icon: allIcons[componentName],
    };
  }

  // names that start with a digit go last
  const isNumeric = ({ id }) => Number(/^\d/.test(id));
  return Array.from(groups.values()).sort(
    (a, b) => isNumeric(a) - isNumeric(b) || a.id.localeCompare(b.id, 'en', { numeric: true }),
  );
}

export const catalog = createCatalog(window.ICONS);

export const catalogById = new Map(catalog.map((group) => [group.id, group]));

export const iconsCount = catalog.reduce((sum, { icons }) => sum + Object.keys(icons).length, 0);

export const sizes = Array.from(new Set(catalog.flatMap(({ icons }) => Object.keys(icons)))).sort(
  (a, b) => a - b,
);

export function getDefaultSize({ icons }) {
  return PREFERRED_SIZES.find((size) => icons[size]) ?? Object.keys(icons)[0];
}

/** `Icon24AddCircle` → `add_circle`, so a pasted component name can be found too. */
function normalizeQuery(query) {
  return query
    .trim()
    .replace(/^Icon\d+/, '')
    .replace(/([a-z\d])([A-Z])/g, '$1_$2')
    .replace(/[’ʼ]/g, "'")
    .toLowerCase();
}

export function filterCatalog({ query, size, style }) {
  const words = normalizeQuery(query).split(/\s+/).filter(Boolean);

  return catalog.filter(
    (group) =>
      (size === 'all' || group.icons[size]) &&
      (style === 'all' || group.isOutline === (style === 'outline')) &&
      words.every((word) => group.searchText.includes(word)),
  );
}

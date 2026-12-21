import {
  AdaptivityProvider,
  AppRoot,
  Button,
  Caption,
  ConfigProvider,
  Flex,
  Footnote,
  IconButton,
  Link,
  Paragraph,
  Placeholder,
  Search,
  SegmentedControl,
  Snackbar,
  SubnavigationButton,
  Tappable,
  Title,
} from '@spaces-ui/ui';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Icon20CopyOutline,
  Icon24Moon,
  Icon24SunOutline,
  Icon28CheckCircleOutline,
  Icon56SearchOutline,
} from '../../dist/index.js';
import { catalogById, filterCatalog, getDefaultSize, iconsCount, sizes } from './catalog.js';
import * as styles from './docs.module.css';
import { IconModal } from './IconModal.js';
import logo from './mark.svg';

const INSTALL_COMMAND = 'npm i @spaces-ui/icons';
const PAGE_SIZE = 240;
const COLOR_SCHEME_KEY = 'spaces-icons-color-scheme';

const STYLES = [
  { value: 'all', label: 'Усі' },
  { value: 'outline', label: 'Контурні' },
  { value: 'fill', label: 'Заповнені' },
];

const COLORS = [
  { name: 'Стандартний', value: 'var(--spaces--color_icon_primary)' },
  { name: 'Синій', value: 'var(--spaces--color_icon_accent)' },
  { name: 'Зелений', value: 'var(--spaces--color_icon_positive)' },
  { name: 'Червоний', value: 'var(--spaces--color_icon_negative)' },
  { name: 'Фіолетовий', value: 'var(--spaces--color_accent_purple)' },
  { name: 'Помаранчевий', value: 'var(--spaces--color_accent_orange)' },
];

const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

function readStoredColorScheme() {
  try {
    const value = localStorage.getItem(COLOR_SCHEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function useColorScheme() {
  const [stored, setStored] = useState(readStoredColorScheme);
  const [system, setSystem] = useState(darkSchemeQuery.matches ? 'dark' : 'light');

  useEffect(() => {
    const onChange = (event) => setSystem(event.matches ? 'dark' : 'light');
    darkSchemeQuery.addEventListener('change', onChange);
    return () => darkSchemeQuery.removeEventListener('change', onChange);
  }, []);

  const colorScheme = stored ?? system;

  const toggle = () => {
    const next = colorScheme === 'dark' ? 'light' : 'dark';
    setStored(next);
    try {
      localStorage.setItem(COLOR_SCHEME_KEY, next);
    } catch {
      // the choice just will not be remembered
    }
  };

  return [colorScheme, toggle];
}

/** The hash looks like `#24/add_circle`, so every icon has its own link. */
function readHash() {
  const [size, id] = window.location.hash.slice(1).split('/');
  const group = catalogById.get(id);
  return group?.icons[size] ? { group, size } : null;
}

function writeHash(selected) {
  const { pathname, search } = window.location;
  const hash = selected ? `#${selected.size}/${selected.group.id}` : '';
  window.history.replaceState(null, '', `${pathname}${search}${hash}`);
}

function pluralize(count) {
  const form = new Intl.PluralRules('uk').select(count);
  return { one: 'іконка', few: 'іконки', many: 'іконок' }[form] ?? 'іконки';
}

function Header({ colorScheme, onColorSchemeToggle }) {
  return (
    <header className={styles.header}>
      <a className={styles.logo} href="./">
        <img src={logo} width={32} height={32} alt="" />
        <span>Spaces Icons</span>
      </a>
      <nav className={styles.nav} aria-label="Сайти Spaces UI">
        <Button mode="tertiary" size="m" href="https://spaces-ui.github.io/ui/">
          Компоненти
        </Button>
        <Button mode="tertiary" size="m" href="https://spaces-ui.github.io/tokens/">
          Токени
        </Button>
        <Button mode="tertiary" size="m" href="https://github.com/spaces-ui/icons">
          GitHub
        </Button>
      </nav>
      <IconButton
        label={colorScheme === 'dark' ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
        onClick={onColorSchemeToggle}
      >
        {colorScheme === 'dark' ? <Icon24SunOutline /> : <Icon24Moon />}
      </IconButton>
    </header>
  );
}

function IconCard({ group, size, onSelect }) {
  const { Icon } = group.icons[size];
  return (
    <li>
      <Tappable
        className={styles.card}
        title={group.id}
        aria-haspopup="dialog"
        onClick={() => onSelect({ group, size })}
      >
        <span className={styles.cardIcon}>
          <Icon />
        </span>
        <Caption className={styles.cardName}>
          {/* a zero-width space after "_" lets long names wrap between words */}
          {group.id.replaceAll('_', '_\u200B')}
        </Caption>
      </Tappable>
    </li>
  );
}

function IconGrid({ groups, size, onSelect }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const sentinelRef = useRef(null);
  const hasMore = limit < groups.length;

  // `limit` restarts the observer: a sentinel that stays visible fires no new event
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (!hasMore) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setLimit((value) => value + PAGE_SIZE),
      { rootMargin: '800px' },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, limit]);

  return (
    <>
      <ul className={styles.grid}>
        {groups.slice(0, limit).map((group) => (
          <IconCard
            key={group.id}
            group={group}
            size={size === 'all' ? getDefaultSize(group) : size}
            onSelect={onSelect}
          />
        ))}
      </ul>
      {hasMore && <div ref={sentinelRef} />}
    </>
  );
}

function Catalog() {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState('all');
  const [style, setStyle] = useState('all');
  const [color, setColor] = useState(COLORS[0].value);
  const [selected, setSelected] = useState(readHash);
  const [modalOpen, setModalOpen] = useState(selected !== null);
  const [toast, setToast] = useState(null);

  const deferredQuery = useDeferredValue(query);
  const groups = useMemo(
    () => filterCatalog({ query: deferredQuery, size, style }),
    [deferredQuery, size, style],
  );

  useEffect(() => {
    const onHashChange = () => {
      const next = readHash();
      if (next) {
        setSelected(next);
      }
      setModalOpen(next !== null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const select = useCallback((next) => {
    setSelected(next);
    setModalOpen(true);
    writeHash(next);
  }, []);

  const close = () => {
    setModalOpen(false);
    writeHash(null);
  };

  const copy = async (text, message) => {
    let result = message;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      result = 'Не вдалося скопіювати';
    }
    setToast({ key: Date.now(), message: result });
  };

  const reset = () => {
    setQuery('');
    setSize('all');
    setStyle('all');
  };

  return (
    <>
      <main className={styles.main}>
        <section className={styles.hero}>
          <Title Component="h1" level="1" className={styles.heroTitle}>
            {iconsCount} іконок для ваших інтерфейсів
          </Title>
          <Paragraph className={styles.heroText}>
            Безплатні SVG-іконки у вигляді React-компонентів. Створені для{' '}
            <Link href="https://spaces-ui.github.io/ui/">Spaces UI</Link>, працюють у будь-якому
            React-застосунку.
          </Paragraph>
          <Tappable
            className={styles.install}
            onClick={() => copy(INSTALL_COMMAND, 'Команду скопійовано')}
          >
            <code className={styles.code}>{INSTALL_COMMAND}</code>
            <Icon20CopyOutline />
          </Tappable>
        </section>

        <div className={styles.toolbar}>
          <Search
            noPadding
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Пошук: кошик, стрілка, user"
            clearLabel="Очистити"
            iconLabel="Пошук"
          />
        </div>

        <div className={styles.filters}>
          <fieldset className={styles.sizes}>
            <legend className={styles.legend}>Розмір</legend>
            {['all', ...sizes].map((value) => (
              <SubnavigationButton
                key={value}
                size="s"
                selected={size === value}
                aria-pressed={size === value}
                onClick={() => setSize(value)}
              >
                {value === 'all' ? 'Усі розміри' : value}
              </SubnavigationButton>
            ))}
          </fieldset>
          <div className={styles.styleControl}>
            <SegmentedControl
              size="m"
              aria-label="Стиль"
              value={style}
              onChange={setStyle}
              options={STYLES}
            />
          </div>
          <fieldset className={styles.colors}>
            <legend className={styles.legend}>Колір</legend>
            {COLORS.map(({ name, value }) => (
              <Tappable
                key={name}
                className={styles.color}
                style={{ color: value }}
                title={name}
                aria-label={name}
                aria-pressed={color === value}
                onClick={() => setColor(value)}
              />
            ))}
          </fieldset>
        </div>

        <Footnote className={styles.count} role="status">
          Знайдено: {groups.length} {pluralize(groups.length)}
        </Footnote>

        <div style={{ color }}>
          {groups.length > 0 ? (
            <IconGrid
              key={`${deferredQuery}/${size}/${style}`}
              groups={groups}
              size={size}
              onSelect={select}
            />
          ) : (
            <Placeholder
              icon={<Icon56SearchOutline />}
              title="Нічого не знайдено"
              action={
                <Button size="m" onClick={reset}>
                  Скинути фільтри
                </Button>
              }
            >
              Спробуйте інше слово або зніміть фільтри
            </Placeholder>
          )}
        </div>
      </main>

      <footer className={styles.footer}>
        <Flex gap="l" justify="center">
          <Link href="https://github.com/spaces-ui/icons/blob/main/LICENSE">Ліцензія MIT</Link>
          <Link href="https://github.com/spaces-ui/icons/issues">Повідомити про помилку</Link>
        </Flex>
      </footer>

      {selected && (
        <IconModal
          open={modalOpen}
          group={selected.group}
          size={selected.size}
          onSizeChange={(value) => select({ group: selected.group, size: value })}
          onClose={close}
          onCopy={copy}
        />
      )}
      {toast && (
        <Snackbar
          key={toast.key}
          duration={2500}
          before={<Icon28CheckCircleOutline />}
          onClosed={() => setToast((value) => (value === toast ? null : value))}
        >
          {toast.message}
        </Snackbar>
      )}
    </>
  );
}

export function App() {
  const [colorScheme, toggleColorScheme] = useColorScheme();

  return (
    <ConfigProvider colorScheme={colorScheme} locale="uk">
      <AdaptivityProvider>
        <AppRoot>
          <div className={styles.page}>
            <Header colorScheme={colorScheme} onColorSchemeToggle={toggleColorScheme} />
            <Catalog />
          </div>
        </AppRoot>
      </AdaptivityProvider>
    </ConfigProvider>
  );
}

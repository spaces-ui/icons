import {
  Button,
  Flex,
  ModalPage,
  ModalPageHeader,
  SegmentedControl,
  SimpleCell,
  Text,
} from '@spaces-ui/ui';
import { useState } from 'react';
import { Icon20CopyOutline, Icon20DownloadOutline } from '../../dist/index.js';
import * as styles from './docs.module.css';

const PREVIEW_SIZE = 96;

function CodeRow({ title, code, onCopy }) {
  return (
    <SimpleCell
      after={<Icon20CopyOutline />}
      overTitle={title}
      multiline
      onClick={() => onCopy(code, 'Код скопійовано')}
    >
      <code className={styles.code}>{code}</code>
    </SimpleCell>
  );
}

export function IconModal({ open, group, size, onSizeChange, onClose, onCopy }) {
  const [svgFailed, setSvgFailed] = useState(false);
  const icon = group.icons[size];
  const { Icon, componentName } = icon;
  const fileName = `${group.id}_${size}.svg`;
  const svgUrl = `svg/${size}/${fileName}`;

  const copySvg = async () => {
    try {
      const response = await fetch(svgUrl);
      if (!response.ok) {
        throw new Error(String(response.status));
      }
      setSvgFailed(false);
      await onCopy(await response.text(), 'SVG скопійовано');
    } catch {
      setSvgFailed(true);
    }
  };

  return (
    <ModalPage
      id="icon"
      open={open}
      size={480}
      header={<ModalPageHeader>{group.id}</ModalPageHeader>}
      modalDismissButtonLabel="Закрити"
      onClose={onClose}
    >
      <div className={styles.modal}>
        <div className={styles.preview}>
          <Icon width={PREVIEW_SIZE} height={PREVIEW_SIZE} />
          <Icon />
        </div>

        <SegmentedControl
          aria-label="Розмір іконки"
          value={size}
          onChange={onSizeChange}
          options={Object.keys(group.icons).map((value) => ({ value, label: value }))}
        />

        <div>
          <CodeRow
            title="Імпорт"
            code={`import { ${componentName} } from '@spaces-ui/icons';`}
            onCopy={onCopy}
          />
          <CodeRow title="Використання" code={`<${componentName} />`} onCopy={onCopy} />
        </div>

        <Flex gap="m" noWrap>
          <Button
            size="l"
            mode="secondary"
            stretched
            before={<Icon20CopyOutline />}
            onClick={copySvg}
          >
            Копіювати SVG
          </Button>
          <Button
            size="l"
            stretched
            before={<Icon20DownloadOutline />}
            href={svgUrl}
            download={fileName}
          >
            Завантажити
          </Button>
        </Flex>
        {svgFailed && (
          <Text role="alert">Не вдалося скопіювати SVG. Спробуйте завантажити файл.</Text>
        )}
      </div>
    </ModalPage>
  );
}

import { generateIcons } from '@spaces-ui/icons-scripts';
import DEPRECATED_ICONS from '../src/deprecated.json' with { type: 'json' };

generateIcons({
  srcDirectory: './src',
  distDirectory: './dist',
  tsFilesDirectory: './ts',
  deprecatedIcons: DEPRECATED_ICONS,
});

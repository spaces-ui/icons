import * as React from 'react';
import { HuePicker as Hue } from 'react-color';
import { createRoot } from 'react-dom/client';
import { aliases } from './aliases.js';
import './docs.css';
import * as allIcons from '../../dist/index.js';

const Icons = {};

window.ICONS.forEach(({ dirname, id, componentName, deprecated }) => {
  if (!Object.hasOwn(Icons, dirname)) {
    Icons[dirname] = {};
  }

  if (!deprecated) {
    Icons[dirname][id] = {
      // biome-ignore lint/performance/noDynamicNamespaceImportAccess: componentName comes from data
      Icon: allIcons[componentName],
      componentName,
    };
  }
});

const example = `import { Icon24Cancel } from '@spaces-ui/icons';

<Icon24Cancel />`;

const sizeExample = `<Icon24Add width={20} height={20} />`;

class Docs extends React.PureComponent {
  constructor(props) {
    super(props);
    const [anchorSize, anchorName] = window.location.hash.replace('#', '').split('/');
    this.state = {
      currentColor: 'rgb(0, 140, 255)',
      selectedIcon: '',
      copied: false,
      anchorSize,
      anchorName,
      search: '',
      exactMatchSearch: false,
    };
  }

  onCurrentColorChange = (color) => this.setState({ currentColor: color.hex });

  onSearchChange = (e) => this.setState({ search: e.target.value });

  onSearchModeChange = (e) => this.setState({ exactMatchSearch: e.target.checked });

  onTextareaChange = () => this.setState({ selectedIcon: null });

  onIconClick = (e) => {
    const { name, size, component } = e.currentTarget.dataset;
    this.setState(
      {
        selectedIcon: component,
        anchorSize: size,
        anchorName: name,
      },
      () => {
        this.textareaEl.select();
        document.execCommand('copy');
        this.setState({ copied: true }, () => {
          this.copiedEl.addEventListener('animationend', () => {
            this.setState({ copied: false });
          });
        });
      },
    );
  };

  getTextareaEl = (el) => {
    this.textareaEl = el;
  };

  getCopiedEl = (el) => {
    this.copiedEl = el;
  };

  isAnchor(size, name) {
    return size === this.state.anchorSize && name === this.state.anchorName;
  }

  render() {
    return (
      <div className="root">
        <h1>Spaces Icons</h1>
        <p>A set of SVG icons as React components.</p>
        <ul>
          <li>
            <a href="https://github.com/spaces-ui/icons">Github</a>
          </li>
          <li>
            <a href="https://npmjs.com/package/@spaces-ui/icons">npm</a>
          </li>
        </ul>
        <h2>Installation</h2>
        <pre>npm i @spaces-ui/icons</pre>
        <h2>Example</h2>
        <pre>{example}</pre>
        <h2>Custom sizes</h2>
        <p>
          Sometimes an icon needs a different size. To do that, pass the
          <code>width</code> and <code>height</code> props, width and height in pixels.{' '}
          <b>They must be numeric values.</b>
        </p>
        <pre>{sizeExample}</pre>
        <h2>Styling</h2>
        <div className="color">
          <p>
            Icons can be colored. The <code>svg</code> element has the rule{' '}
            <code>fill: currentColor</code>. In other words, the icon color matches the current
            value of the <code>color</code> property.
          </p>
          <div className="color-picker">
            <Hue
              color={this.state.currentColor}
              onChange={this.onCurrentColorChange}
              width="100%"
            />
          </div>
        </div>
        <h2>
          <input
            placeholder="search"
            // biome-ignore lint/a11y/noAutofocus: we consider it better for UX
            autoFocus={true}
            type="text"
            onChange={this.onSearchChange}
            value={this.state.search}
          />
        </h2>
        <h2>
          <input
            type="checkbox"
            id="search-mode"
            onChange={this.onSearchModeChange}
            checked={this.state.exactMatchSearch}
          />
          <label htmlFor="search-mode">Exact match</label>
        </h2>
        {Object.keys(Icons).map((size) => (
          <div key={size} className="size">
            <h3>{size}</h3>
            <div className="icons" style={{ color: this.state.currentColor }}>
              {Object.keys(Icons[size])
                .filter(
                  (iconName) =>
                    iconName.indexOf(this.state.search) > -1 ||
                    (!this.state.exactMatchSearch &&
                      aliases[iconName.replace('_outline', '')]?.findIndex((alias) =>
                        alias.includes(this.state.search),
                      ) > -1),
                )
                .map((iconName) => {
                  const { Icon, componentName } = Icons[size][iconName];
                  return (
                    <a
                      href={`#${size}/${iconName}`}
                      className={`icon ${this.isAnchor(size, iconName) ? 'icon--anchor' : ''}`}
                      style={{ width: `${size}px`, height: `${size}px`, color: 'inherit' }}
                      key={iconName}
                      onClick={this.onIconClick}
                      data-name={iconName}
                      data-size={size}
                      data-component={componentName}
                    >
                      <Icon />
                      <div className="icon-name">{iconName}</div>
                    </a>
                  );
                })}
            </div>
          </div>
        ))}
        <textarea
          ref={this.getTextareaEl}
          value={this.state.selectedIcon}
          onChange={this.onTextareaChange}
        />
        {this.state.copied && (
          <div className="copied" ref={this.getCopiedEl}>
            copied
          </div>
        )}
      </div>
    );
  }
}

const root = createRoot(document.getElementById('root'));
root.render(<Docs />);

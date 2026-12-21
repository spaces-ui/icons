import type * as React from 'react';
import { type SvgIconProps, SvgIconRoot } from './SvgIconRoot';

type SvgIconRootV2Props = SvgIconProps & {
  spacesIconId: string;
  spacesProps: SvgIconProps;
  spacesAttrs?: SvgIconProps | undefined;
  children?: React.ReactNode | undefined;
};

export function SvgIconRootV2({
  spacesIconId,
  spacesAttrs,
  children,
  spacesProps,
  width: widthProp,
  height: heightProp,
  viewBox: viewBoxProp,
  ...restProps
}: SvgIconRootV2Props) {
  const {
    width: widthByUser,
    height: heightByUser,
    viewBox: viewBoxByUser,
    ...restSpacesProps
  } = spacesProps;

  return (
    <SvgIconRoot
      baseClassName={`spacesIcon--${spacesIconId}`}
      width={widthByUser || widthProp}
      height={heightByUser || heightProp}
      viewBox={viewBoxByUser || viewBoxProp}
      {...restProps}
      {...restSpacesProps}
      style={
        spacesProps.fill ? { color: spacesProps.fill, ...spacesProps.style } : spacesProps.style
      }
      {...spacesAttrs}
    >
      {spacesProps.children}
      {children}
    </SvgIconRoot>
  );
}

import React from 'react';
import Svg, { Rect, Path, Circle, Text as SvgText } from 'react-native-svg';

export default function BrandLogo({ darkBackground = true, width = 180, height = 32 }) {
  const primaryTextColor = darkBackground ? '#FFFFFF' : '#082B50';
  const secondaryTextColor = darkBackground ? '#FFC900' : '#145A91';

  return (
    <Svg width={width} height={height} viewBox="0 0 260 44" fill="none">
      <Rect x="2" y="4" width="36" height="36" rx="8" fill="#FFC900" />
      <Path d="M12 13H28V18H17V21H25V26H17V33H12V13Z" fill="#082B50" />
      <Circle cx="27" cy="29" r="3.5" fill="#145A91" />
      <SvgText
        x="48"
        y="21"
        fontSize="14"
        fontWeight="800"
        letterSpacing="1"
        fill={primaryTextColor}
      >
        FORGE INDIA
      </SvgText>
      <SvgText
        x="48"
        y="35"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2"
        fill={secondaryTextColor}
      >
        CONNECT
      </SvgText>
    </Svg>
  );
}

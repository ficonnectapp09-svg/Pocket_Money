import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

const LOGO_ASSET = require('../../assets/forge-logo.jpg');

export default function BrandLogo({ darkBackground = true, width = 180, height = 32 }) {
  const iconSize = Math.max(26, Math.min(height + 4, 38));
  const primaryTextColor = darkBackground ? '#FFFFFF' : '#082B50';
  const secondaryTextColor = darkBackground ? '#FFC900' : '#145A91';

  return (
    <View style={[styles.row, { minWidth: Math.min(width, 160) }]}>
      <Image
        source={LOGO_ASSET}
        style={[styles.img, { width: iconSize, height: iconSize, borderRadius: iconSize / 2 }]}
        resizeMode="cover"
      />
      <View>
        <Text style={[styles.title, { color: primaryTextColor }]}>FORGE INDIA</Text>
        <Text style={[styles.sub, { color: secondaryTextColor }]}>CONNECT</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  img: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  title: { fontSize: 12, fontWeight: '800', letterSpacing: 0.7, lineHeight: 14 },
  sub: { fontSize: 9, fontWeight: '700', letterSpacing: 1.6, lineHeight: 12 },
});

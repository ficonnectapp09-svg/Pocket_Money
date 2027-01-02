import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { USER_COLORS } from '../../theme/userTokens';

export default function ReferAndEarnHeading({ title = 'REFER & EARN' }) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <Text style={styles.title}>{title}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  line: {
    flex: 1,
    height: 2,
    borderRadius: 1,
    backgroundColor: USER_COLORS.blue,
    opacity: 0.55,
  },
  title: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: USER_COLORS.primary,
    textTransform: 'uppercase',
  },
});

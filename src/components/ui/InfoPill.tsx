import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii } from '@/src/theme';

type InfoPillProps = {
  label: string;
  icon?: ReactNode;
};

export function InfoPill({ label, icon }: InfoPillProps) {
  return (
    <View style={styles.pill}>
      {icon}
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  text: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
});

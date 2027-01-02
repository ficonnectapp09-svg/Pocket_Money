import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Briefcase } from 'lucide-react-native';
import { USER_COLORS } from '../../theme/userTokens';

function formatRewardAmount(reward) {
  if (!reward || reward.amount == null) return 'On Review';
  if (reward.rewardType === 'PERCENTAGE' || reward.type === 'PERCENTAGE') {
    return `${reward.amount}%`;
  }
  return `₹${Number(reward.amount).toLocaleString('en-IN')}`;
}

export default function ProjectCard({ project, index = 0, onPress }) {
  const [imgFailed, setImgFailed] = useState(false);
  const reward = project?.effectiveReward;
  const isVariable = Boolean(reward?.isVariable || reward?.maxAmount || reward?.rewardType === 'PERCENTAGE');
  const iconBg = index % 2 === 0 ? USER_COLORS.infoBg : USER_COLORS.accentSoft;
  const uri = project?.imageUrl || project?.bannerUrl;

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      style={styles.card}
      onPress={onPress}
    >
      <View style={styles.body}>
        {/* Middle icon + name beside it */}
        <View style={styles.middleRow}>
          {uri && !imgFailed ? (
            <Image
              source={{ uri }}
              style={styles.thumb}
              resizeMode="cover"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
              <Briefcase size={20} color={USER_COLORS.primary} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={2}>
              {project?.name}
            </Text>
            {project?.description ? (
              <Text style={styles.desc} numberOfLines={1}>
                {project.description}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Centered reward caption */}
        <Text style={styles.caption} numberOfLines={1}>
          {isVariable ? 'Earn up to' : 'Earn per verified lead'}
        </Text>
      </View>

      {/* Attached Royal-Blue Bottom Reward Footer */}
      <View style={styles.footer}>
        <Text style={styles.rewardAmount} numberOfLines={1}>
          {formatRewardAmount(reward)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48.2%',
    minHeight: 152,
    backgroundColor: USER_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    overflow: 'hidden',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#071B45',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  body: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  middleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginVertical: 8,
  },
  thumb: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 13.5,
    fontWeight: '800',
    color: USER_COLORS.textPrimary,
    lineHeight: 17,
  },
  desc: {
    fontSize: 10.5,
    color: USER_COLORS.textSecondary,
    marginTop: 2,
  },
  caption: {
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '600',
    color: USER_COLORS.textSecondary,
  },
  footer: {
    height: 40,
    width: '100%',
    backgroundColor: USER_COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  rewardAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: USER_COLORS.accent,
  },
});

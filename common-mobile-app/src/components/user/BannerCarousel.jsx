import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react-native';
import { userMobileService } from '../../modules/manager/leads/services/mobileApi';
import { useAuth } from '../../context/AuthContext';
import { USER_COLORS, USER_RADIUS } from '../../theme/userTokens';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = SCREEN_WIDTH - 32;

export default function BannerCarousel({ navigation }) {
  const { isAuthenticated } = useAuth();
  const audience = isAuthenticated ? 'AUTHENTICATED' : 'GUEST';
  const scrollRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['common-user-banners', audience],
    queryFn: () => userMobileService.getBanners(audience),
    staleTime: 30_000,
  });

  const banners = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  useEffect(() => {
    setActiveIdx(0);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % banners.length;
        scrollRef.current?.scrollTo({ x: next * CARD_WIDTH, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length, paused]);

  if (isLoading) {
    return <View style={[styles.wrap, styles.skeleton]} />;
  }

  if (!banners.length) {
    return (
      <View style={[styles.wrap, styles.emptyBanner]}>
        <View style={styles.emptyPill}>
          <Text style={styles.emptyPillText}>SPONSORED &amp; FEATURED</Text>
        </View>
        <Text style={styles.title}>Advertisement &amp; Campaign Highlights</Text>
        <Text style={styles.desc}>
          Active promotions published by Admin will appear here.
        </Text>
      </View>
    );
  }

  const handlePress = (b) => {
    if (!b) return;
    if (b.actionType === 'PROJECT' && b.projectId) {
      const pid = b.projectId?._id || b.projectId;
      navigation.navigate('ProjectDetail', { id: pid, name: b.projectId?.name || b.title });
      return;
    }
    if (b.actionType === 'INTERNAL_ROUTE' && b.targetUrl) {
      if (b.targetUrl.includes('projects')) {
        navigation.navigate('UserProjects');
      } else if (b.targetUrl.includes('wallet')) {
        navigation.navigate(isAuthenticated ? 'UserWallet' : 'Auth');
      }
      return;
    }
    if (b.actionType === 'EXTERNAL_URL' && /^https?:\/\//i.test(b.targetUrl || '')) {
      Linking.openURL(b.targetUrl).catch(() => {});
    }
  };

  return (
    <View style={styles.wrap}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => setPaused(true)}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
          setActiveIdx(idx);
          setPaused(false);
        }}
      >
        {banners.map((b) => (
          <TouchableOpacity
            key={b._id}
            activeOpacity={0.92}
            style={[styles.slide, { width: CARD_WIDTH }]}
            onPress={() => handlePress(b)}
          >
            <Image
              source={{ uri: b.mobileImageUrl || b.desktopImageUrl }}
              style={styles.img}
              resizeMode="cover"
            />
            <View style={styles.overlay}>
              <Text style={styles.title} numberOfLines={2}>
                {b.title}
              </Text>
              {b.description ? (
                <Text style={styles.desc} numberOfLines={2}>
                  {b.description}
                </Text>
              ) : null}
              {b.actionType !== 'NONE' && (
                <View style={styles.ctaPill}>
                  <Text style={styles.ctaText}>{b.actionLabel || 'Explore'}</Text>
                  <ArrowRight size={13} color={USER_COLORS.primary} />
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {banners.length > 1 && (
        <View style={styles.dots}>
          {banners.map((b, i) => (
            <View
              key={b._id || i}
              style={[styles.dot, i === activeIdx && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 16, marginTop: 14, borderRadius: USER_RADIUS.lg, overflow: 'hidden' },
  skeleton: { height: 168, backgroundColor: '#E2E8F0' },
  emptyBanner: {
    height: 152,
    backgroundColor: USER_COLORS.primaryDark,
    padding: 16,
    justifyContent: 'center',
  },
  emptyPill: {
    alignSelf: 'flex-start',
    backgroundColor: USER_COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 8,
  },
  emptyPillText: { fontSize: 9.5, fontWeight: '800', color: USER_COLORS.primary },
  slide: { height: 168, backgroundColor: USER_COLORS.primary, borderRadius: USER_RADIUS.lg, overflow: 'hidden' },
  img: { width: '100%', height: '100%', opacity: 0.78 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8,36,61,0.48)',
    padding: 16,
    justifyContent: 'flex-end',
  },
  title: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  desc: { fontSize: 11, color: '#E2E8F0', marginTop: 3 },
  ctaPill: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: USER_COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  ctaText: { fontSize: 11, fontWeight: '800', color: USER_COLORS.primary },
  dots: {
    position: 'absolute',
    bottom: 10,
    right: 12,
    flexDirection: 'row',
    gap: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
  dotActive: { width: 16, backgroundColor: USER_COLORS.accent },
});

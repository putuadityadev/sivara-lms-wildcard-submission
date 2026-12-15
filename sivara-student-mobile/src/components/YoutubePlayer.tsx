// src/components/YoutubePlayer.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { IconBrandYoutube, IconAlertTriangle } from '@tabler/icons-react-native';
import { colors } from '../theme/colors';
import { font } from '../theme/typography';
import { youtubeEmbedUrl, youtubeWatchUrl } from '../lib/youtube';

// YouTube rejects embeds without a Referer ("Error 153"), so send the app's web origin.
const EMBED_REFERER = 'https://sivara.id/';

interface Props {
  videoId: string;
}

export function YoutubePlayer({ videoId }: Props) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const openInYoutube = () => {
    Linking.openURL(youtubeWatchUrl(videoId)).catch(() => {});
  };

  return (
    <View>
      <View style={styles.frame}>
        {failed ? (
          <View style={styles.overlay}>
            <IconAlertTriangle size={28} color={colors.warning.main} />
            <Text style={styles.errorText}>Video tidak dapat diputar di aplikasi.</Text>
          </View>
        ) : (
          <WebView
            source={{ uri: youtubeEmbedUrl(videoId), headers: { Referer: EMBED_REFERER } }}
            style={styles.webview}
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled
            domStorageEnabled
            setSupportMultipleWindows={false}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
            onHttpError={() => {
              setLoading(false);
              setFailed(true);
            }}
          />
        )}
        {loading && !failed ? (
          <View style={[styles.overlay, styles.loadingOverlay]} pointerEvents="none">
            <ActivityIndicator color="#ffffff" />
          </View>
        ) : null}
      </View>

      <Pressable style={styles.fallbackBtn} onPress={openInYoutube} hitSlop={6}>
        <IconBrandYoutube size={16} color="#e53935" />
        <Text style={styles.fallbackText}>Buka di YouTube</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  webview: {
    flex: 1,
    backgroundColor: '#000000',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: colors.grey[900],
  },
  loadingOverlay: {
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  errorText: {
    ...font(500, 13),
    color: '#ffffff',
    textAlign: 'center',
  },
  fallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 6,
    paddingVertical: 8,
  },
  fallbackText: {
    ...font(600, 12),
    color: colors.grey[700],
  },
});

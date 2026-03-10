import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { LoadingBlock } from '@/src/components/ui/LoadingBlock';
import { getBlogPost, type BlogPost } from '@/src/lib/blog';
import { formatDate, stripHtml } from '@/src/lib/format';
import { colors, spacing } from '@/src/theme';

export default function BlogDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    getBlogPost(slug)
      .then((result) => {
        if (mounted) {
          setPost(result);
        }
      })
      .catch(() => {
        if (mounted) {
          setPost(null);
          setErrorMessage('Blog içeriği yüklenemedi. Lütfen daha sonra tekrar deneyin.');
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <AppScreen title="Blog">
        <LoadingBlock />
      </AppScreen>
    );
  }

  if (!post) {
    return (
      <AppScreen title="Blog">
        <AppCard>
          <Text style={styles.title}>{errorMessage ? 'İçerik Yüklenemedi' : 'Yazı bulunamadı'}</Text>
          <Text style={styles.body}>
            {errorMessage ?? 'Aradığınız blog içeriği mevcut değil veya yayından kaldırılmış olabilir.'}
          </Text>
        </AppCard>
      </AppScreen>
    );
  }

  return (
    <AppScreen title={post.title} subtitle={`${post.author} • ${formatDate(post.created_at)}`}>
      <AppCard>
        <Text style={styles.category}>{post.category?.name ?? 'Blog'}</Text>
        <Text style={styles.body}>{stripHtml(post.content)}</Text>
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  category: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  body: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 26,
  },
});

import { useEffect, useState } from 'react';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { LoadingBlock } from '@/src/components/ui/LoadingBlock';
import { getBlogPosts, type BlogPost } from '@/src/lib/blog';
import { formatDate, stripHtml } from '@/src/lib/format';
import { colors, radii, spacing } from '@/src/theme';

export default function BlogListScreen() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    getBlogPosts({ limit: 20, search: query || undefined })
      .then((result) => {
        if (mounted) {
          setPosts(result.posts);
        }
      })
      .catch(() => {
        if (mounted) {
          setPosts([]);
          setErrorMessage('Blog yazıları yüklenemedi. Lütfen daha sonra tekrar deneyin.');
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
  }, [query]);

  return (
    <AppScreen
      title="Finansman Rehberleri"
      subtitle="Faizsiz finansman, ev ve araba kredisi konularında uzman rehberleri."
    >
      <View style={styles.searchWrap}>
        <Search color={colors.textMuted} size={18} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Başlık veya özet ara..."
          placeholderTextColor="#94A3B8"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} style={styles.clearButton}>
            <X color={colors.textMuted} size={16} />
          </Pressable>
        ) : null}
      </View>

      {isLoading ? <LoadingBlock /> : null}
      {!isLoading && errorMessage ? <Text style={styles.empty}>{errorMessage}</Text> : null}
      {!isLoading && posts.length === 0 ? <Text style={styles.empty}>Yayında blog yazısı bulunamadı.</Text> : null}
      {posts.map((post) => (
        <Link key={post.id} href={{ pathname: '/(tabs)/blog/[slug]', params: { slug: post.slug } }} asChild>
          <Pressable style={({ pressed }) => pressed ? { opacity: 0.85, transform: [{ scale: 0.98 }] } : {}}>
            <AppCard style={styles.card}>
              <Text style={styles.meta}>{post.category?.name ?? 'Blog'} • {formatDate(post.created_at)}</Text>
              <Text style={styles.title}>{post.title}</Text>
              <Text style={styles.excerpt} numberOfLines={3}>
                {post.excerpt ?? stripHtml(post.content)}
              </Text>
              <View style={styles.footer}>
                <Text style={styles.author}>{post.author}</Text>
                <Text style={styles.readTime}>{post.read_time}</Text>
              </View>
            </AppCard>
          </Pressable>
        </Link>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    color: colors.text,
    fontSize: 16,
  },
  clearButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  card: {
    gap: spacing.sm,
  },
  meta: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '800',
  },
  excerpt: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  author: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  readTime: {
    color: colors.textMuted,
    fontSize: 12,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 14,
  },
});

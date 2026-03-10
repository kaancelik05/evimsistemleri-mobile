import { supabase, isSupabaseConfigured } from '@/src/lib/supabase';

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  author: string;
  category: {
    id: string;
    name: string;
    slug: string;
    icon: string;
  } | null;
  tags: string[];
  image_url: string | null;
  featured: boolean;
  published: boolean;
  read_time: string;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export async function getBlogPosts(filters: {
  category?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
} = {}) {
  if (!isSupabaseConfigured()) {
    return { posts: [], total: 0 };
  }

  let query = supabase
    .from('blog_posts')
    .select(
      `
      *,
      category:blog_categories(id, name, slug, icon)
    `,
      { count: 'exact' },
    )
    .eq('published', true)
    .order('created_at', { ascending: false });

  if (filters.category && filters.category !== 'Tumu') {
    const { data: categoryData } = await supabase
      .from('blog_categories')
      .select('id')
      .eq('slug', filters.category)
      .single();

    if (categoryData) {
      query = query.eq('category_id', categoryData.id);
    }
  }

  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,excerpt.ilike.%${filters.search}%`);
  }

  if (typeof filters.featured === 'boolean') {
    query = query.eq('featured', filters.featured);
  }

  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  if (typeof filters.offset === 'number') {
    query = query.range(filters.offset, filters.offset + (filters.limit ?? 10) - 1);
  }

  const { data, error, count } = await query;

  if (error) {
    throw error;
  }

  return {
    posts: (data ?? []) as BlogPost[],
    total: count ?? 0,
  };
}

export async function getBlogPost(slug: string) {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const { data, error } = await supabase
    .from('blog_posts')
    .select(
      `
      *,
      category:blog_categories(id, name, slug, icon)
    `,
    )
    .eq('slug', slug)
    .eq('published', true)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    throw error;
  }

  return data as BlogPost;
}

export async function getBlogCategories() {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const { data, error } = await supabase.from('blog_categories').select('*').order('name');

  if (error) {
    throw error;
  }

  return (data ?? []) as BlogCategory[];
}

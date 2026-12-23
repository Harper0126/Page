import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  LogOut,
  PenLine,
  Plus,
  Send,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';

interface ProjectOption {
  slug: string;
  title: string;
}

interface Props {
  projects: ProjectOption[];
}

interface PostRecord {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  relatedProject: string | null;
  coverImage: string | null;
  status: 'published' | 'draft';
  source: string;
  publishedAt: string;
}

interface GalleryRecord {
  id: number;
  plate: string;
  src: string;
  titleZh: string;
  captionZh: string;
  category: 'places' | 'craft' | 'notes';
  locationZh: string;
  meta: string;
  takenDate: string;
  source: string;
}

interface NowRecord {
  id: number;
  contentZh: string;
  location: string | null;
  source: string;
  createdAt: string;
}

type ProjectStatus = 'active' | 'shipped' | 'archived' | 'experiment';
type ProjectCategory = 'web' | 'tool' | 'design' | 'ai' | 'experiment';
type ProjectCoverStyle = 'paper-grid' | 'ink-wave' | 'dot-matrix' | 'archival-lines';

interface ProjectRecord {
  id: number;
  slug: string;
  title: string;
  titleEn: string | null;
  summary: string;
  summaryEn: string | null;
  content: string;
  contentEn: string | null;
  year: number;
  status: ProjectStatus;
  category: ProjectCategory;
  tags: string[];
  featured: boolean;
  role: string;
  roleEn: string | null;
  stack: string[];
  demoUrl: string | null;
  repoUrl: string | null;
  relatedPosts: string[];
  coverStyle: ProjectCoverStyle;
  coverImage: string | null;
  order: number | null;
  publishStatus: 'published' | 'draft';
  source: string;
  createdAt: string;
  updatedAt: string;
}

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  active: '进行中',
  shipped: '已上线',
  experiment: '实验中',
  archived: '已归档',
};

const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: 'Web 应用',
  tool: '工具',
  design: '设计',
  ai: 'AI 探索',
  experiment: '实验',
};

const PROJECT_COVER_LABELS: Record<ProjectCoverStyle, string> = {
  'paper-grid': '纸面网格',
  'ink-wave': '水墨波形',
  'dot-matrix': '点阵比例',
  'archival-lines': '档案线稿',
};

type TabId = 'posts' | 'projects' | 'gallery' | 'now' | 'api';

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}.${m}.${day} ${hh}:${mm}`;
}

export default function AdminStudio({ projects }: Props) {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [wechatConfigured, setWechatConfigured] = useState(false);
  const [tokenPreview, setTokenPreview] = useState('');

  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<TabId>('posts');
  const [toast, setToast] = useState<string | null>(null);

  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [dbProjects, setDbProjects] = useState<ProjectRecord[]>([]);
  const [gallery, setGallery] = useState<GalleryRecord[]>([]);
  const [nowList, setNowList] = useState<NowRecord[]>([]);

  const allProjectOptions = useMemo(() => {
    const map = new Map<string, ProjectOption>();
    for (const p of projects) {
      map.set(p.slug, p);
    }
    for (const p of dbProjects) {
      map.set(p.slug, { slug: p.slug, title: p.title });
    }
    return Array.from(map.values());
  }, [projects, dbProjects]);

  // Post editor state
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postSummary, setPostSummary] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postTags, setPostTags] = useState('');
  const [postProject, setPostProject] = useState('');
  const [postStatus, setPostStatus] = useState<'published' | 'draft'>('published');
  const [postCover, setPostCover] = useState('');
  const [postMode, setPostMode] = useState<'write' | 'preview'>('write');
  const [savingPost, setSavingPost] = useState(false);
  const [uploadingPostImg, setUploadingPostImg] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  // Project editor state
  const currentYear = new Date().getFullYear();
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projSlug, setProjSlug] = useState('');
  const [projTitle, setProjTitle] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projYear, setProjYear] = useState(String(currentYear));
  const [projStatus, setProjStatus] = useState<ProjectStatus>('active');
  const [projCategory, setProjCategory] = useState<ProjectCategory>('web');
  const [projPublishStatus, setProjPublishStatus] = useState<'published' | 'draft'>('published');
  const [projRole, setProjRole] = useState('设计与开发');
  const [projStack, setProjStack] = useState('');
  const [projTags, setProjTags] = useState('');
  const [projOrder, setProjOrder] = useState('');
  const [projFeatured, setProjFeatured] = useState(false);
  const [projDemoUrl, setProjDemoUrl] = useState('');
  const [projRepoUrl, setProjRepoUrl] = useState('');
  const [projCoverStyle, setProjCoverStyle] = useState<ProjectCoverStyle>('paper-grid');
  const [projCoverImage, setProjCoverImage] = useState('');
  const [projContent, setProjContent] = useState('');
  const [projTitleEn, setProjTitleEn] = useState('');
  const [projSummaryEn, setProjSummaryEn] = useState('');
  const [projRoleEn, setProjRoleEn] = useState('');
  const [projContentEn, setProjContentEn] = useState('');
  const [projMode, setProjMode] = useState<'write' | 'preview'>('write');
  const [savingProj, setSavingProj] = useState(false);
  const [uploadingProjCover, setUploadingProjCover] = useState(false);
  const [uploadingProjImg, setUploadingProjImg] = useState(false);
  const projContentRef = useRef<HTMLTextAreaElement>(null);

  // Gallery upload state
  const [galSrc, setGalSrc] = useState('');
  const [galMeta, setGalMeta] = useState('');
  const [galDate, setGalDate] = useState('');
  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galLocation, setGalLocation] = useState('');
  const [galCategory, setGalCategory] = useState<'places' | 'craft' | 'notes'>('places');
  const [uploadingGal, setUploadingGal] = useState(false);
  const [savingGal, setSavingGal] = useState(false);

  // Now state
  const [nowText, setNowText] = useState('');
  const [nowLocation, setNowLocation] = useState('');
  const [savingNow, setSavingNow] = useState(false);

  // Copy state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const [pRes, projRes, gRes, nRes] = await Promise.all([
        fetch('/api/posts?includeDrafts=1'),
        fetch('/api/projects?includeDrafts=1'),
        fetch('/api/gallery'),
        fetch('/api/now'),
      ]);
      if (pRes.ok) {
        const pData = await pRes.json();
        setPosts(pData.items || []);
      }
      if (projRes.ok) {
        const projData = await projRes.json();
        setDbProjects(projData.items || []);
      }
      if (gRes.ok) {
        const gData = await gRes.json();
        setGallery(gData.items || []);
      }
      if (nRes.ok) {
        const nData = await nRes.json();
        setNowList(nData.items || []);
      }
    } catch {}
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setUsingDefaults(Boolean(data.usingDefaultCredentials));
      setWechatConfigured(Boolean(data.wechatConfigured));
      setTokenPreview(data.apiTokenPreview || '');
      if (data.authenticated) {
        await loadAllData();
      }
    } finally {
      setAuthChecked(true);
    }
  }, [loadAllData]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.error || '登录失败');
        return;
      }
      setPassword('');
      await checkAuth();
      showToast('欢迎回来');
    } catch {
      setLoginError('网络请求失败');
    } finally {
      setLoggingIn(false);
    }
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjSlug('');
    setProjTitle('');
    setProjSummary('');
    setProjYear(String(new Date().getFullYear()));
    setProjStatus('active');
    setProjCategory('web');
    setProjPublishStatus('published');
    setProjRole('设计与开发');
    setProjStack('');
    setProjTags('');
    setProjOrder('');
    setProjFeatured(false);
    setProjDemoUrl('');
    setProjRepoUrl('');
    setProjCoverStyle('paper-grid');
    setProjCoverImage('');
    setProjContent('');
    setProjTitleEn('');
    setProjSummaryEn('');
    setProjRoleEn('');
    setProjContentEn('');
    setProjMode('write');
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setPosts([]);
    setDbProjects([]);
    setGallery([]);
    setNowList([]);
    resetProjectForm();
  };

  const uploadImageFile = async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/media/upload', { method: 'POST', body: form });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || '上传失败');
    }
    return data as { url: string; meta: string; takenDate: string };
  };

  const handleInsertImageToPost = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPostImg(true);
    try {
      const uploaded = await uploadImageFile(file);
      const snippet = `\n![${file.name.replace(/\.[^.]+$/, '')}](${uploaded.url})\n`;
      if (contentRef.current) {
        const el = contentRef.current;
        const start = el.selectionStart ?? postContent.length;
        const end = el.selectionEnd ?? postContent.length;
        const next = postContent.slice(0, start) + snippet + postContent.slice(end);
        setPostContent(next);
      } else {
        setPostContent((prev) => prev + snippet);
      }
      if (!postCover) setPostCover(uploaded.url);
      showToast(`已上传并插入图片（${uploaded.meta}）`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '图片上传失败');
    } finally {
      setUploadingPostImg(false);
    }
  };

  const resetPostForm = () => {
    setEditingPostId(null);
    setPostTitle('');
    setPostSummary('');
    setPostContent('');
    setPostTags('');
    setPostProject('');
    setPostStatus('published');
    setPostCover('');
    setPostMode('write');
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) {
      showToast('请输入文章标题');
      return;
    }
    setSavingPost(true);
    try {
      const payload = {
        title: postTitle.trim(),
        summary: postSummary.trim(),
        content: postContent,
        tags: postTags
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean),
        relatedProject: postProject || null,
        coverImage: postCover || null,
        status: postStatus,
        source: window.innerWidth < 768 ? 'mobile' : 'web',
      };

      const url = editingPostId ? `/api/posts/${editingPostId}` : '/api/posts';
      const method = editingPostId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '保存失败');
      }
      showToast(editingPostId ? '文章已更新' : '文章已发布，前台即时生效');
      resetPostForm();
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSavingPost(false);
    }
  };

  const handleEditPost = (post: PostRecord) => {
    setEditingPostId(post.id);
    setPostTitle(post.title);
    setPostSummary(post.summary);
    setPostContent(post.content);
    setPostTags(post.tags.join(', '));
    setPostProject(post.relatedProject || '');
    setPostStatus(post.status);
    setPostCover(post.coverImage || '');
    setPostMode('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePost = async (id: number) => {
    if (!window.confirm('确定删除这篇文章吗？')) return;
    const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('已删除');
      await loadAllData();
    }
  };

  const handleProjectCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingProjCover(true);
    try {
      const uploaded = await uploadImageFile(file);
      setProjCoverImage(uploaded.url);
      showToast('封面图已上传');
    } catch (err) {
      showToast(err instanceof Error ? err.message : '封面图上传失败');
    } finally {
      setUploadingProjCover(false);
    }
  };

  const handleInsertImageToProject = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingProjImg(true);
    try {
      const uploaded = await uploadImageFile(file);
      const snippet = `\n![${file.name.replace(/\.[^.]+$/, '')}](${uploaded.url})\n`;
      if (projContentRef.current) {
        const el = projContentRef.current;
        const start = el.selectionStart ?? projContent.length;
        const end = el.selectionEnd ?? projContent.length;
        const next = projContent.slice(0, start) + snippet + projContent.slice(end);
        setProjContent(next);
      } else {
        setProjContent((prev) => prev + snippet);
      }
      if (!projCoverImage) setProjCoverImage(uploaded.url);
      showToast(`已上传并插入图片（${uploaded.meta}）`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '图片上传失败');
    } finally {
      setUploadingProjImg(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) {
      showToast('请输入项目名称');
      return;
    }
    const parsedYear = Number(projYear);
    if (!Number.isInteger(parsedYear) || parsedYear < 1970 || parsedYear > 2100) {
      showToast('请输入有效年份（1970-2100）');
      return;
    }
    const parsedOrder = projOrder.trim() === '' ? null : Number(projOrder);
    if (parsedOrder !== null && !Number.isInteger(parsedOrder)) {
      showToast('排序权重需为整数');
      return;
    }

    setSavingProj(true);
    try {
      const payload = {
        ...(editingProjectId ? {} : { slug: projSlug.trim() || undefined }),
        title: projTitle.trim(),
        titleEn: projTitleEn.trim() || null,
        summary: projSummary.trim(),
        summaryEn: projSummaryEn.trim() || null,
        content: projContent,
        contentEn: projContentEn || null,
        year: parsedYear,
        status: projStatus,
        category: projCategory,
        tags: projTags
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean),
        featured: projFeatured,
        role: projRole.trim(),
        roleEn: projRoleEn.trim() || null,
        stack: projStack
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean),
        demoUrl: projDemoUrl.trim() || null,
        repoUrl: projRepoUrl.trim() || null,
        coverStyle: projCoverStyle,
        coverImage: projCoverImage.trim() || null,
        order: parsedOrder,
        publishStatus: projPublishStatus,
        source: window.innerWidth < 768 ? 'mobile' : 'web',
      };

      const url = editingProjectId ? `/api/projects/${editingProjectId}` : '/api/projects';
      const method = editingProjectId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '保存失败');
      }
      showToast(editingProjectId ? '项目已更新' : '项目已发布，前台即时生效');
      resetProjectForm();
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSavingProj(false);
    }
  };

  const handleEditProject = (proj: ProjectRecord) => {
    setEditingProjectId(proj.id);
    setProjSlug(proj.slug);
    setProjTitle(proj.title);
    setProjSummary(proj.summary);
    setProjYear(String(proj.year));
    setProjStatus(proj.status);
    setProjCategory(proj.category);
    setProjPublishStatus(proj.publishStatus);
    setProjRole(proj.role);
    setProjStack(proj.stack.join(', '));
    setProjTags(proj.tags.join(', '));
    setProjOrder(proj.order !== null ? String(proj.order) : '');
    setProjFeatured(proj.featured);
    setProjDemoUrl(proj.demoUrl || '');
    setProjRepoUrl(proj.repoUrl || '');
    setProjCoverStyle(proj.coverStyle);
    setProjCoverImage(proj.coverImage || '');
    setProjContent(proj.content);
    setProjTitleEn(proj.titleEn || '');
    setProjSummaryEn(proj.summaryEn || '');
    setProjRoleEn(proj.roleEn || '');
    setProjContentEn(proj.contentEn || '');
    setProjMode('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = async (id: number) => {
    if (!window.confirm('确定删除这个项目吗？')) return;
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingProjectId === id) resetProjectForm();
      showToast('已删除');
      await loadAllData();
    }
  };

  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingGal(true);
    try {
      const uploaded = await uploadImageFile(file);
      setGalSrc(uploaded.url);
      setGalMeta(uploaded.meta);
      setGalDate(uploaded.takenDate);
      if (!galTitle) {
        setGalTitle(file.name.replace(/\.[^.]+$/, ''));
      }
      showToast(`照片已上传 · ${uploaded.meta}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '照片上传失败');
    } finally {
      setUploadingGal(false);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galSrc) {
      showToast('请先拍照或选择图片');
      return;
    }
    if (!galTitle.trim()) {
      showToast('请填写图版标题');
      return;
    }
    setSavingGal(true);
    try {
      const res = await fetch('/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          src: galSrc,
          titleZh: galTitle.trim(),
          captionZh: galCaption.trim(),
          category: galCategory,
          locationZh: galLocation.trim(),
          meta: galMeta || 'Photo',
          takenDate: galDate,
          source: window.innerWidth < 768 ? 'mobile' : 'web',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '发布失败');
      }
      setGalSrc('');
      setGalMeta('');
      setGalDate('');
      setGalTitle('');
      setGalCaption('');
      setGalLocation('');
      showToast('已加入画廊，前台即时生效');
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '发布失败');
    } finally {
      setSavingGal(false);
    }
  };

  const handleDeleteGallery = async (id: number) => {
    if (!window.confirm('确定从画廊移除这张图版吗？')) return;
    const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('已移除');
      await loadAllData();
    }
  };

  const handleSaveNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nowText.trim()) return;
    setSavingNow(true);
    try {
      const res = await fetch('/api/now', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentZh: nowText.trim(),
          location: nowLocation.trim() || undefined,
          source: window.innerWidth < 768 ? 'mobile' : 'web',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '发布失败');
      }
      setNowText('');
      showToast('近况已更新');
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '发布失败');
    } finally {
      setSavingNow(false);
    }
  };

  const handleDeleteNow = async (id: number) => {
    if (!window.confirm('确定删除这条近况吗？')) return;
    const res = await fetch(`/api/now/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('已删除');
      await loadAllData();
    }
  };

  const copySnippet = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {}
  };

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://harpertrump.top';

  const wechatSnippet = `// 1. 小程序登录（仅白名单 openid 可换取 token）
wx.login({
  success: ({ code }) => {
    wx.request({
      url: '${origin}/api/auth/wechat',
      method: 'POST',
      data: { code },
      success: (res) => wx.setStorageSync('folio_token', res.data.token),
    });
  },
});

// 2. 拍照上传图片（自动提取 EXIF）
wx.chooseMedia({
  count: 1,
  mediaType: ['image'],
  success: ({ tempFiles }) => {
    wx.uploadFile({
      url: '${origin}/api/media/upload',
      filePath: tempFiles[0].tempFilePath,
      name: 'file',
      header: { Authorization: 'Bearer ' + wx.getStorageSync('folio_token') },
      success: (res) => {
        const { url, meta, takenDate } = JSON.parse(res.data);
        // 3. 写入画廊
        wx.request({
          url: '${origin}/api/gallery',
          method: 'POST',
          header: { Authorization: 'Bearer ' + wx.getStorageSync('folio_token') },
          data: { src: url, titleZh: '今日随拍', meta, takenDate, source: 'wechat' },
        });
      },
    });
  },
});`;

  const curlSnippet = `curl -X POST "${origin}/api/now" \\
  -H "Authorization: Bearer <API_TOKEN>" \\
  -H "Content-Type: application/json" \\
  -d '{"contentZh":"拍了一张很喜欢的晚霞","location":"北京","source":"mobile"}'`;

  if (!authChecked) {
    return (
      <div className="py-20 text-center font-mono text-xs text-[var(--fg-subtle)]">
        Loading studio…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-sm py-10">
        <div className="paper-card rounded-xl p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
            STUDIO · ADMIN
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[var(--fg)]">
            写作与拍传后台
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--fg-muted)]">
            登录后可在手机或电脑直接写文章、管理项目、拍照发画廊、更新近况，发布即生效。
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                管理密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="输入 ADMIN_PASSWORD"
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                autoFocus
              />
            </div>

            {loginError && (
              <p className="text-[13px] text-[var(--accent)]">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !password}
              className="w-full rounded-md bg-[var(--fg)] px-4 py-2.5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loggingIn ? '验证中…' : '进入 Studio'}
            </button>
          </form>

          {usingDefaults && (
            <p className="mt-5 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] p-3 font-mono text-[11px] leading-relaxed text-[var(--fg-muted)]">
              当前为本地默认密码：<strong className="text-[var(--fg)]">folio-admin-2026</strong>。上线服务器前请务必在 <code>.env</code> 中修改。
            </p>
          )}
        </div>
      </div>
    );
  }

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'posts', label: '写文章', icon: <PenLine className="h-4 w-4" /> },
    { id: 'projects', label: '项目管理', icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'gallery', label: '画廊拍传', icon: <Camera className="h-4 w-4" /> },
    { id: 'now', label: '近况速记', icon: <Clock className="h-4 w-4" /> },
    { id: 'api', label: '小程序接入', icon: <Code2 className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 rounded-lg border border-[var(--border-strong)] bg-[var(--fg)] px-4 py-2.5 text-xs font-medium text-[var(--bg)] shadow-lg">
          {toast}
        </div>
      )}

      {/* Studio Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
            STUDIO · LIVE CMS
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[var(--fg)]">
            随手写作与拍传台
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--fg-muted)]">
            手机浏览器可将本页「添加到主屏幕」，体验接近原生 App。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/writing"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>查看前台</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>退出</span>
          </button>
        </div>
      </div>

      {/* Default Credential Warning */}
      {usingDefaults && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-[13px] text-[var(--fg)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            正在使用本地默认密钥。部署到腾讯云前，请在 <code>.env</code> 设置强密码 <code>ADMIN_PASSWORD</code>、<code>API_TOKEN</code> 和 <code>AUTH_SECRET</code>。
          </span>
        </div>
      )}

      {/* Tab Bar */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-[13px] transition-colors ${
                active
                  ? 'border-[var(--fg)] bg-[var(--fg)] font-medium text-[var(--bg)]'
                  : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: POSTS */}
      {tab === 'posts' && (
        <div className="space-y-8">
          <form onSubmit={handleSavePost} className="paper-card space-y-4 rounded-xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium text-[var(--fg)]">
                {editingPostId ? '编辑文章' : '新建文章'}
              </h2>
              {editingPostId && (
                <button
                  type="button"
                  onClick={resetPostForm}
                  className="text-xs text-[var(--fg-subtle)] underline hover:text-[var(--fg)]"
                >
                  取消编辑
                </button>
              )}
            </div>

            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="文章标题 *"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 font-serif text-lg text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
            />

            <input
              type="text"
              value={postSummary}
              onChange={(e) => setPostSummary(e.target.value)}
              placeholder="一句话摘要（列表页展示）"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--fg)] focus:border-[var(--border-strong)] focus:outline-none"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={postTags}
                onChange={(e) => setPostTags(e.target.value)}
                placeholder="标签（逗号分隔，如 Full-Stack, Node）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              />
              <select
                value={postProject}
                onChange={(e) => setPostProject(e.target.value)}
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              >
                <option value="">不关联项目</option>
                {allProjectOptions.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    关联：{p.title}
                  </option>
                ))}
              </select>
              <select
                value={postStatus}
                onChange={(e) =>
                  setPostStatus(e.target.value === 'draft' ? 'draft' : 'published')
                }
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              >
                <option value="published">直接发布</option>
                <option value="draft">存为草稿</option>
              </select>
            </div>

            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[var(--border)] py-2.5">
              <div className="inline-flex rounded border border-[var(--border)] bg-[var(--bg-elevated)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPostMode('write')}
                  className={`rounded px-2.5 py-1 ${
                    postMode === 'write'
                      ? 'bg-[var(--bg-card)] font-medium text-[var(--fg)]'
                      : 'text-[var(--fg-muted)]'
                  }`}
                >
                  写作
                </button>
                <button
                  type="button"
                  onClick={() => setPostMode('preview')}
                  className={`rounded px-2.5 py-1 ${
                    postMode === 'preview'
                      ? 'bg-[var(--bg-card)] font-medium text-[var(--fg)]'
                      : 'text-[var(--fg-muted)]'
                  }`}
                >
                  预览
                </button>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:opacity-85">
                <ImageIcon className="h-3.5 w-3.5" />
                <span>{uploadingPostImg ? '上传中…' : '拍照 / 传图插入正文'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleInsertImageToPost}
                  className="hidden"
                  disabled={uploadingPostImg}
                />
              </label>
            </div>

            {postMode === 'write' ? (
              <textarea
                ref={contentRef}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                rows={12}
                placeholder="支持 Markdown 语法。点上方「拍照 / 传图插入正文」可直接把手机照片插进来…"
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3.5 font-mono text-[13px] leading-relaxed text-[var(--fg)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            ) : (
              <div className="min-h-[240px] rounded-md border border-[var(--border)] bg-[var(--bg-elevated)]/50 p-4 text-[14.5px] leading-relaxed whitespace-pre-wrap text-[var(--fg)]">
                {postContent || '暂无正文内容'}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[11px] text-[var(--fg-subtle)]">
                {postCover ? `已设封面图：${postCover}` : '可选：插入的第一张图会自动作为封面'}
              </span>
              <button
                type="submit"
                disabled={savingPost}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--fg)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{savingPost ? '发布中…' : editingPostId ? '保存修改' : '发布文章'}</span>
              </button>
            </div>
          </form>

          {/* Existing DB Posts */}
          <section className="space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
              动态发布的文章（SQLite · {posts.length}）
            </h3>
            {posts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--border-strong)] py-10 text-center text-sm text-[var(--fg-subtle)]">
                还没有在线发布的文章（原有 MDX 文章仍会正常展示）。
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
                {posts.map((post) => (
                  <li
                    key={post.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <a
                          href={`/writing/${post.slug}`}
                          className="truncate font-serif text-lg font-medium text-[var(--fg)] hover:text-[var(--accent)]"
                        >
                          {post.title}
                        </a>
                        {post.status === 'draft' && (
                          <span className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-subtle)]">
                            草稿
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--fg-subtle)] tabular-nums">
                        {formatShortDate(post.publishedAt)}
                        {post.relatedProject ? ` · 关联 ${post.relatedProject}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditPost(post)}
                        className="rounded border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post.id)}
                        className="rounded border border-[var(--border)] p-1.5 text-[var(--fg-subtle)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                        aria-label="删除"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: PROJECTS */}
      {tab === 'projects' && (
        <div className="space-y-8">
          <form onSubmit={handleSaveProject} className="paper-card space-y-4 rounded-xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium text-[var(--fg)]">
                {editingProjectId ? '编辑项目' : '新建项目'}
              </h2>
              {editingProjectId && (
                <button
                  type="button"
                  onClick={resetProjectForm}
                  className="text-xs text-[var(--fg-subtle)] underline hover:text-[var(--fg)]"
                >
                  取消编辑
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="项目名称 *"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 font-serif text-lg text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none sm:col-span-2"
              />
              <input
                type="text"
                value={projSlug}
                onChange={(e) => setProjSlug(e.target.value)}
                disabled={Boolean(editingProjectId)}
                placeholder={editingProjectId ? 'slug 不可修改' : '自定义 slug（可选，英文）'}
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[12.5px] text-[var(--fg)] focus:border-[var(--border-strong)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <input
              type="text"
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
              placeholder="一句话简介（项目列表与卡片展示）"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--fg)] focus:border-[var(--border-strong)] focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <input
                type="number"
                min={1970}
                max={2100}
                value={projYear}
                onChange={(e) => setProjYear(e.target.value)}
                placeholder="年份"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[13px] text-[var(--fg)] focus:outline-none"
              />
              <select
                value={projStatus}
                onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              >
                <option value="active">进行中</option>
                <option value="shipped">已上线</option>
                <option value="experiment">实验中</option>
                <option value="archived">已归档</option>
              </select>
              <select
                value={projCategory}
                onChange={(e) => setProjCategory(e.target.value as ProjectCategory)}
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              >
                <option value="web">Web 应用</option>
                <option value="tool">工具</option>
                <option value="design">设计</option>
                <option value="ai">AI 探索</option>
                <option value="experiment">实验</option>
              </select>
              <select
                value={projPublishStatus}
                onChange={(e) =>
                  setProjPublishStatus(e.target.value === 'draft' ? 'draft' : 'published')
                }
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              >
                <option value="published">直接发布</option>
                <option value="draft">存为草稿</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                value={projRole}
                onChange={(e) => setProjRole(e.target.value)}
                placeholder="角色（如 设计与开发）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              />
              <input
                type="text"
                value={projStack}
                onChange={(e) => setProjStack(e.target.value)}
                placeholder="技术栈（逗号分隔）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              />
              <input
                type="text"
                value={projTags}
                onChange={(e) => setProjTags(e.target.value)}
                placeholder="标签（逗号分隔）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
              />
              <input
                type="number"
                value={projOrder}
                onChange={(e) => setProjOrder(e.target.value)}
                placeholder="排序权重（可选，越小越前）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[13px] text-[var(--fg)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={projDemoUrl}
                onChange={(e) => setProjDemoUrl(e.target.value)}
                placeholder="演示地址 demoUrl（可选，如 https://... 或 /lab）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[12.5px] text-[var(--fg)] focus:outline-none"
              />
              <input
                type="text"
                value={projRepoUrl}
                onChange={(e) => setProjRepoUrl(e.target.value)}
                placeholder="源码仓库 repoUrl（可选，如 https://github.com/...）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[12.5px] text-[var(--fg)] focus:outline-none"
              />
            </div>

            {/* Cover & Featured */}
            <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/40 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={projCoverStyle}
                    onChange={(e) => setProjCoverStyle(e.target.value as ProjectCoverStyle)}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-[12.5px] text-[var(--fg)] focus:outline-none"
                  >
                    {(Object.keys(PROJECT_COVER_LABELS) as ProjectCoverStyle[]).map((styleKey) => (
                      <option key={styleKey} value={styleKey}>
                        默认封面：{PROJECT_COVER_LABELS[styleKey]}
                      </option>
                    ))}
                  </select>

                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:opacity-85">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingProjCover ? '上传中…' : '上传封面图'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProjectCoverUpload}
                      className="hidden"
                      disabled={uploadingProjCover}
                    />
                  </label>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[var(--fg)] select-none">
                  <input
                    type="checkbox"
                    checked={projFeatured}
                    onChange={(e) => setProjFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>设为首页精选项目</span>
                </label>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={projCoverImage}
                  onChange={(e) => setProjCoverImage(e.target.value)}
                  placeholder="封面图地址（可选；留空则使用上方纸感 SVG 封面）"
                  className="flex-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[12px] text-[var(--fg)] focus:outline-none"
                />
                {projCoverImage && (
                  <button
                    type="button"
                    onClick={() => setProjCoverImage('')}
                    className="shrink-0 rounded border border-[var(--border)] px-2.5 py-1.5 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                  >
                    清除封面图
                  </button>
                )}
              </div>

              {projCoverImage && (
                <img
                  src={projCoverImage}
                  alt="项目封面预览"
                  className="max-h-40 rounded-md border border-[var(--border)] object-cover"
                />
              )}
            </div>

            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[var(--border)] py-2.5">
              <div className="inline-flex rounded border border-[var(--border)] bg-[var(--bg-elevated)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setProjMode('write')}
                  className={`rounded px-2.5 py-1 ${
                    projMode === 'write'
                      ? 'bg-[var(--bg-card)] font-medium text-[var(--fg)]'
                      : 'text-[var(--fg-muted)]'
                  }`}
                >
                  写作
                </button>
                <button
                  type="button"
                  onClick={() => setProjMode('preview')}
                  className={`rounded px-2.5 py-1 ${
                    projMode === 'preview'
                      ? 'bg-[var(--bg-card)] font-medium text-[var(--fg)]'
                      : 'text-[var(--fg-muted)]'
                  }`}
                >
                  预览
                </button>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:opacity-85">
                <ImageIcon className="h-3.5 w-3.5" />
                <span>{uploadingProjImg ? '上传中…' : '拍照 / 传图插入正文'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleInsertImageToProject}
                  className="hidden"
                  disabled={uploadingProjImg}
                />
              </label>
            </div>

            {projMode === 'write' ? (
              <textarea
                ref={projContentRef}
                value={projContent}
                onChange={(e) => setProjContent(e.target.value)}
                rows={10}
                placeholder="支持 Markdown 语法，用来介绍项目背景、架构设计与亮点复盘…"
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3.5 font-mono text-[13px] leading-relaxed text-[var(--fg)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            ) : (
              <div className="min-h-[200px] rounded-md border border-[var(--border)] bg-[var(--bg-elevated)]/50 p-4 text-[14.5px] leading-relaxed whitespace-pre-wrap text-[var(--fg)]">
                {projContent || '暂无详情内容'}
              </div>
            )}

            {/* Optional English Translation */}
            <details className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/30 px-4 py-3">
              <summary className="cursor-pointer font-mono text-[11.5px] uppercase tracking-wider text-[var(--fg-muted)]">
                英文版字段（可选，留空自动回退中文）
              </summary>
              <div className="mt-3 space-y-3 border-t border-[var(--border)] pt-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={projTitleEn}
                    onChange={(e) => setProjTitleEn(e.target.value)}
                    placeholder="English Title"
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={projRoleEn}
                    onChange={(e) => setProjRoleEn(e.target.value)}
                    placeholder="English Role (e.g. Design & Engineering)"
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={projSummaryEn}
                  onChange={(e) => setProjSummaryEn(e.target.value)}
                  placeholder="English Summary"
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:outline-none"
                />
                <textarea
                  value={projContentEn}
                  onChange={(e) => setProjContentEn(e.target.value)}
                  rows={6}
                  placeholder="English Markdown content..."
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--fg)] focus:outline-none"
                />
              </div>
            </details>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[11px] text-[var(--fg-subtle)]">
                发布后会自动出现在 /projects 与写文章时的「关联项目」下拉框中
              </span>
              <button
                type="submit"
                disabled={savingProj}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--fg)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{savingProj ? '保存中…' : editingProjectId ? '保存修改' : '发布项目'}</span>
              </button>
            </div>
          </form>

          {/* Existing DB Projects */}
          <section className="space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
              动态发布的项目（SQLite · {dbProjects.length}）
            </h3>
            {dbProjects.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--border-strong)] py-10 text-center text-sm text-[var(--fg-subtle)]">
                还没有在线添加的项目（原有 MDX 项目仍会正常展示）。
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
                {dbProjects.map((proj) => (
                  <li
                    key={proj.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`/projects/${proj.slug}`}
                          className="truncate font-serif text-lg font-medium text-[var(--fg)] hover:text-[var(--accent)]"
                        >
                          {proj.title}
                        </a>
                        {proj.featured && (
                          <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                            <Star className="h-2.5 w-2.5" />
                            精选
                          </span>
                        )}
                        {proj.publishStatus === 'draft' && (
                          <span className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-subtle)]">
                            草稿
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--fg-subtle)] tabular-nums">
                        {proj.year} · {PROJECT_CATEGORY_LABELS[proj.category]} ·{' '}
                        {PROJECT_STATUS_LABELS[proj.status]}
                        {proj.stack.length > 0 ? ` · ${proj.stack.slice(0, 3).join(', ')}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditProject(proj)}
                        className="rounded border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj.id)}
                        className="rounded border border-[var(--border)] p-1.5 text-[var(--fg-subtle)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                        aria-label="删除"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: GALLERY */}
      {tab === 'gallery' && (
        <div className="space-y-8">
          <form onSubmit={handleSaveGallery} className="paper-card space-y-4 rounded-xl p-5 sm:p-6">
            <h2 className="font-serif text-xl font-medium text-[var(--fg)]">
              拍完照直发画廊
            </h2>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/40 px-4 py-8 text-center transition-colors hover:border-[var(--accent)]">
              {galSrc ? (
                <img
                  src={galSrc}
                  alt="Preview"
                  className="max-h-64 rounded-md border border-[var(--border)] object-contain"
                />
              ) : (
                <>
                  <Upload className="h-7 w-7 text-[var(--fg-subtle)]" />
                  <span className="text-sm font-medium text-[var(--fg)]">
                    {uploadingGal ? '上传并解析 EXIF 中…' : '点此拍照或从相册选择图片'}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--fg-subtle)]">
                    自动读取相机型号 / 焦段 / 光圈 / 拍摄时间（≤ 15MB）
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleGalleryFile}
                className="hidden"
                disabled={uploadingGal}
              />
            </label>

            {galMeta && (
              <p className="font-mono text-[11.5px] text-[var(--accent)]">
                EXIF：{galMeta} · {galDate}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder="图版标题 *"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:outline-none"
              />
              <input
                type="text"
                value={galLocation}
                onChange={(e) => setGalLocation(e.target.value)}
                placeholder="地点（可选）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:outline-none"
              />
              <select
                value={galCategory}
                onChange={(e) =>
                  setGalCategory(e.target.value as 'places' | 'craft' | 'notes')
                }
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:outline-none"
              >
                <option value="places">场所</option>
                <option value="craft">器物</option>
                <option value="notes">样本</option>
              </select>
            </div>

            <textarea
              value={galCaption}
              onChange={(e) => setGalCaption(e.target.value)}
              rows={2}
              placeholder="一句配文或拍摄记录（可选）"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:outline-none"
            />

            <button
              type="submit"
              disabled={savingGal || !galSrc}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--fg)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{savingGal ? '发布中…' : '发布到画廊'}</span>
            </button>
          </form>

          {gallery.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="paper-card flex flex-col overflow-hidden rounded-lg p-2"
                >
                  <img
                    src={item.src}
                    alt={item.titleZh}
                    className="aspect-[4/3] w-full rounded object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 px-1 pt-2">
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm font-medium text-[var(--fg)]">
                        {item.titleZh}
                      </p>
                      <p className="font-mono text-[10px] text-[var(--fg-subtle)]">
                        图版 {item.plate} · {item.takenDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(item.id)}
                      className="rounded p-1 text-[var(--fg-subtle)] hover:text-[var(--accent)]"
                      aria-label="删除"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: NOW */}
      {tab === 'now' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveNow} className="paper-card space-y-3 rounded-xl p-5 sm:p-6">
            <h2 className="font-serif text-xl font-medium text-[var(--fg)]">
              随手记一条近况
            </h2>
            <textarea
              value={nowText}
              onChange={(e) => setNowText(e.target.value)}
              rows={3}
              placeholder="刚做了什么、在看什么、或者一个突然想到的点子…"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)] focus:border-[var(--border-strong)] focus:outline-none"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="text"
                value={nowLocation}
                onChange={(e) => setNowLocation(e.target.value)}
                placeholder="所在位置（可选）"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--fg)] focus:outline-none sm:w-48"
              />
              <button
                type="submit"
                disabled={savingNow || !nowText.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--fg)] px-5 py-2 text-sm font-medium text-[var(--bg)] hover:opacity-90 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{savingNow ? '发布中…' : '发布近况'}</span>
              </button>
            </div>
          </form>

          {nowList.length > 0 && (
            <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
              {nowList.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-[14px] leading-relaxed text-[var(--fg)] whitespace-pre-wrap">
                      {item.contentZh}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[var(--fg-subtle)] tabular-nums">
                      {formatShortDate(item.createdAt)}
                      {item.location ? ` · ${item.location}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteNow(item.id)}
                    className="rounded p-1 text-[var(--fg-subtle)] hover:text-[var(--accent)]"
                    aria-label="删除"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* TAB 4: API & MINI PROGRAM */}
      {tab === 'api' && (
        <div className="space-y-6">
          <div className="paper-card rounded-xl p-5 sm:p-6">
            <h2 className="font-serif text-xl font-medium text-[var(--fg)]">
              统一接口说明（小程序 / 快捷指令通用）
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--fg-muted)]">
              等你的域名备案通过并配好 HTTPS 后，把域名加入微信小程序后台的 <code>request</code> 与 <code>uploadFile</code> 合法域名即可直连。
            </p>

            <div className="mt-4 flex flex-wrap gap-3 font-mono text-[11.5px]">
              <span className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--fg)]">
                API_TOKEN：{tokenPreview || '已配置'}
              </span>
              <span
                className={`rounded border px-2.5 py-1 ${
                  wechatConfigured
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
                }`}
              >
                微信登录：{wechatConfigured ? '已启用' : '待配置 .env'}
              </span>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-left font-mono text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--fg-subtle)]">
                    <th className="py-2 pr-4 font-normal">方法</th>
                    <th className="py-2 pr-4 font-normal">路径</th>
                    <th className="py-2 font-normal">用途</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] text-[var(--fg)]">
                  <tr><td className="py-2 pr-4 text-[var(--accent)]">POST</td><td className="py-2 pr-4">/api/auth/wechat</td><td className="py-2 font-sans text-[var(--fg-muted)]">wx.login() code 换取 Bearer token</td></tr>
                  <tr><td className="py-2 pr-4 text-[var(--accent)]">POST</td><td className="py-2 pr-4">/api/media/upload</td><td className="py-2 font-sans text-[var(--fg-muted)]">multipart 上传图片，自动读 EXIF</td></tr>
                  <tr><td className="py-2 pr-4 text-[var(--accent)]">POST</td><td className="py-2 pr-4">/api/posts</td><td className="py-2 font-sans text-[var(--fg-muted)]">发布 / 存草稿 Markdown 文章</td></tr>
                  <tr><td className="py-2 pr-4 text-[var(--accent)]">POST</td><td className="py-2 pr-4">/api/projects</td><td className="py-2 font-sans text-[var(--fg-muted)]">新增项目档案</td></tr>
                  <tr><td className="py-2 pr-4 text-[var(--accent)]">POST</td><td className="py-2 pr-4">/api/gallery</td><td className="py-2 font-sans text-[var(--fg-muted)]">新增画廊图版</td></tr>
                  <tr><td className="py-2 pr-4 text-[var(--accent)]">POST</td><td className="py-2 pr-4">/api/now</td><td className="py-2 font-sans text-[var(--fg-muted)]">发一条近况动态</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* WeChat Snippet */}
          <div className="paper-card overflow-hidden rounded-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-elevated)]/60 px-4 py-2.5">
              <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                微信小程序调用示例（wx.login + 拍照直传）
              </span>
              <button
                type="button"
                onClick={() => copySnippet('wx', wechatSnippet)}
                className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                {copiedKey === 'wx' ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                <span>{copiedKey === 'wx' ? '已复制' : '复制'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-[var(--fg)]">
              {wechatSnippet}
            </pre>
          </div>

          {/* cURL / Shortcuts Snippet */}
          <div className="paper-card overflow-hidden rounded-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-elevated)]/60 px-4 py-2.5">
              <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                cURL / iOS 快捷指令示例
              </span>
              <button
                type="button"
                onClick={() => copySnippet('curl', curlSnippet)}
                className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                {copiedKey === 'curl' ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                <span>{copiedKey === 'curl' ? '已复制' : '复制'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-[var(--fg)]">
              {curlSnippet}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

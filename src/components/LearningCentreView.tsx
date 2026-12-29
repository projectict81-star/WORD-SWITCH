import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Clock, Search, Tag } from 'lucide-react';
import type { ButtonStyle } from '../shared/types.ts';
import {
  getArticleById,
  LEARNING_ARTICLES,
  LEARNING_CATEGORIES,
  type LearningArticle,
  type LearningCategory,
} from '../data/learningArticles.ts';
import { getButtonRadiusClass } from './ui/Primitives.tsx';
import { AdSlot } from './AdSlot.tsx';

interface LearningCentreViewProps {
  buttonStyle: ButtonStyle;
  initialArticleSlug?: string | null;
  onArticleChange?: (article: LearningArticle | null) => void;
  onPlayNow: () => void;
}

export function LearningCentreView({
  buttonStyle,
  initialArticleSlug,
  onArticleChange,
  onPlayNow,
}: LearningCentreViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | LearningCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(
    initialArticleSlug ? getArticleById(initialArticleSlug)?.id || null : null
  );
  const btnRadius = getButtonRadiusClass(buttonStyle);

  const activeArticle = useMemo(
    () => (activeArticleId ? LEARNING_ARTICLES.find((a) => a.id === activeArticleId) || null : null),
    [activeArticleId]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LEARNING_ARTICLES.filter((a) => {
      if (selectedCategory !== 'All' && a.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.intro.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const openArticle = (article: LearningArticle) => {
    setActiveArticleId(article.id);
    onArticleChange?.(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeArticle = () => {
    setActiveArticleId(null);
    onArticleChange?.(null);
  };

  if (activeArticle) {
    const related = activeArticle.relatedIds
      .map((id) => LEARNING_ARTICLES.find((a) => a.id === id))
      .filter((a): a is LearningArticle => Boolean(a));

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={closeArticle}
          className={`px-3.5 h-9 ${btnRadius} ws-surface border text-xs font-medium inline-flex items-center gap-1.5 ws-muted hover:text-[var(--ws-text)] cursor-pointer`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Learning Centre</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <article className="lg:col-span-8 ws-surface border rounded-2xl p-6 sm:p-10 space-y-7 min-w-0">
            <header className="space-y-3 border-b border-[var(--ws-border-subtle)] pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs ws-muted">
                <span className="inline-flex items-center gap-1 ws-accent-text font-semibold">
                  <Tag className="w-3.5 h-3.5" />
                  {activeArticle.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {activeArticle.readTime}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.publishedDate}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-display font-extrabold leading-tight">
                {activeArticle.title}
              </h1>
              <p className="text-sm sm:text-base ws-muted leading-relaxed">{activeArticle.intro}</p>
            </header>

            <AdSlot slotId="AD_MOBILE" />

            <div className="space-y-8">
              {activeArticle.sections.map((sec, idx) => (
                <section key={sec.heading} className="space-y-3.5">
                  <h2 className="text-lg sm:text-xl font-display font-bold">{sec.heading}</h2>
                  {sec.paragraphs.map((p, i) => (
                    <p key={i} className="text-sm sm:text-base leading-relaxed ws-muted">
                      {p}
                    </p>
                  ))}
                  {sec.examples && sec.examples.length > 0 && (
                    <div className="ws-surface-2 border rounded-xl p-4 space-y-2.5">
                      {sec.examples.map((ex) => (
                        <div key={ex.label} className="text-xs sm:text-sm space-y-0.5">
                          <div className="font-semibold text-[var(--ws-text)]">{ex.label}</div>
                          <div className="font-mono-num ws-accent-text break-words">{ex.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  {idx === 0 && <AdSlot slotId="AD_CONTENT" className="pt-2" />}
                </section>
              ))}

              <section className="ws-surface-2 border border-[var(--ws-accent)]/35 rounded-2xl p-5 space-y-3">
                <h2 className="text-base sm:text-lg font-display font-bold">Practical Learning Tips</h2>
                <ul className="space-y-2 text-sm ws-muted list-disc list-inside">
                  {activeArticle.tips.map((tip) => (
                    <li key={tip} className="leading-relaxed">
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-2 pt-2 border-t border-[var(--ws-border-subtle)]">
                <h2 className="text-base sm:text-lg font-display font-bold">Conclusion</h2>
                <p className="text-sm sm:text-base ws-muted leading-relaxed">{activeArticle.conclusion}</p>
              </section>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ws-border-subtle)]">
              <span className="text-xs ws-muted">Ready to put these ideas into practice?</span>
              <button
                type="button"
                onClick={onPlayNow}
                className={`px-5 h-10 ${btnRadius} ws-accent-bg text-xs sm:text-sm font-semibold cursor-pointer`}
              >
                Play Word Switch
              </button>
            </div>
          </article>

          <aside className="lg:col-span-4 space-y-6 min-w-0">
            <AdSlot slotId="AD_SIDEBAR" />

            {related.length > 0 && (
              <div className="ws-surface border rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-display font-bold">Related Articles</h2>
                <div className="space-y-2.5">
                  {related.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => openArticle(rel)}
                      className="w-full p-3.5 rounded-xl ws-surface-2 border border-transparent hover:border-[var(--ws-accent)] text-left space-y-1 cursor-pointer transition-colors"
                    >
                      <div className="text-[11px] ws-accent-text font-semibold">{rel.category}</div>
                      <div className="text-xs sm:text-sm font-semibold leading-snug">{rel.title}</div>
                      <div className="text-[11px] ws-muted">{rel.readTime}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold ws-accent-text">
          <BookOpen className="w-4 h-4" />
          <span>WORD SWITCH LEARNING CENTRE</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">
          Guides for Vocabulary, Spelling, and Smarter Word Play
        </h1>
        <p className="text-sm sm:text-base ws-muted leading-relaxed">
          Explore {LEARNING_ARTICLES.length} original educational articles spanning all {LEARNING_CATEGORIES.length} learning categories—written to sharpen both everyday English and competitive Word Switch play.
        </p>
      </header>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <label className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 ws-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles, topics, or skills..."
            aria-label="Search learning articles"
            className={`w-full h-11 pl-10 pr-4 ${btnRadius} ws-surface border border-[var(--ws-border-subtle)] text-sm focus:border-[var(--ws-accent)] focus:outline-none`}
          />
        </label>
        <div className="text-xs ws-muted font-mono-num">
          Showing {filteredArticles.length} of {LEARNING_ARTICLES.length} articles
        </div>
      </div>

      {/* Category Filter Strip */}
      <nav aria-label="Article categories" className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['All', ...LEARNING_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 h-9 ${btnRadius} text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
              selectedCategory === cat
                ? 'ws-accent-bg border-transparent'
                : 'ws-surface ws-muted hover:text-[var(--ws-text)] border-[var(--ws-border-subtle)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </nav>

      <AdSlot slotId="AD_MOBILE" />

      {filteredArticles.length === 0 ? (
        <div className="ws-surface border rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-semibold">No articles match your filter.</p>
          <p className="text-xs ws-muted">Try clearing your search or choosing &ldquo;All&rdquo; categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredArticles.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => openArticle(article)}
              className="ws-surface border rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:border-[var(--ws-accent)] transition-colors cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="ws-accent-text font-semibold truncate">{article.category}</span>
                  <span className="ws-muted shrink-0">{article.readTime}</span>
                </div>
                <h2 className="font-display font-bold text-base sm:text-lg leading-snug">
                  {article.title}
                </h2>
                <p className="text-xs sm:text-sm ws-muted leading-relaxed">{article.summary}</p>
              </div>
              <div className="text-xs font-semibold ws-accent-text">Read article →</div>
            </button>
          ))}
        </div>
      )}

      <AdSlot slotId="AD_CONTENT" />
    </div>
  );
}

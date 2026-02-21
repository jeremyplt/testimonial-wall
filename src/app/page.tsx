"use client";

import { useState, useEffect, useCallback } from "react";

interface Testimonial {
  id: string;
  name: string;
  role?: string;
  avatar?: string;
  content: string;
  rating: number;
  source: string;
  featured: boolean;
  createdAt: string;
}

const KEY = "testimonials";
const get = (): Testimonial[] => typeof window !== "undefined" ? JSON.parse(localStorage.getItem(KEY) || "[]") : [];
const save = (t: Testimonial[]) => localStorage.setItem(KEY, JSON.stringify(t));

export default function Home() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState("5");
  const [source, setSource] = useState("App Store");

  const refresh = useCallback(() => setTestimonials(get()), []);
  useEffect(() => { refresh(); }, [refresh]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !content) return;
    const items = get();
    items.push({
      id: crypto.randomUUID(), name, role: role || undefined, content,
      rating: parseInt(rating), source, featured: false,
      createdAt: new Date().toISOString(),
    });
    save(items);
    setName(""); setRole(""); setContent("");
    setShowAdd(false);
    refresh();
  };

  const toggleFeatured = (id: string) => {
    const items = get();
    const item = items.find((t) => t.id === id);
    if (item) { item.featured = !item.featured; save(items); refresh(); }
  };

  const deleteItem = (id: string) => { save(get().filter((t) => t.id !== id)); refresh(); };

  const avgRating = testimonials.length > 0
    ? (testimonials.reduce((s, t) => s + t.rating, 0) / testimonials.length).toFixed(1) : "0";

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Testimonial Wall</h1>
            <p className="text-gray-500">{testimonials.length} testimonials | ⭐ {avgRating} avg</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowEmbed(true)} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg">
              Embed Code
            </button>
            <button onClick={() => setShowAdd(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">+ Add</button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total", value: testimonials.length, color: "text-blue-600" },
            { label: "Featured", value: testimonials.filter((t) => t.featured).length, color: "text-yellow-600" },
            { label: "5-Star", value: testimonials.filter((t) => t.rating === 5).length, color: "text-green-600" },
            { label: "Avg Rating", value: `⭐ ${avgRating}`, color: "text-purple-600" },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Masonry grid */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
          {testimonials.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).map((t) => (
            <div key={t.id} className={`break-inside-avoid bg-white dark:bg-gray-900 rounded-xl p-5 border ${t.featured ? "border-yellow-300 dark:border-yellow-700 ring-1 ring-yellow-200" : "border-gray-200 dark:border-gray-800"}`}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    {t.role && <p className="text-xs text-gray-400">{t.role}</p>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => toggleFeatured(t.id)} className="text-xs" title="Toggle featured">
                    {t.featured ? "⭐" : "☆"}
                  </button>
                  <button onClick={() => deleteItem(t.id)} className="text-xs text-red-400">✕</button>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">&ldquo;{t.content}&rdquo;</p>
              <div className="flex justify-between items-center">
                <span className="text-xs">{"⭐".repeat(t.rating)}</span>
                <span className="text-xs text-gray-400">{t.source}</span>
              </div>
            </div>
          ))}
        </div>

        {testimonials.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-6xl mb-4">💬</p>
            <p>No testimonials yet. Add your first one!</p>
          </div>
        )}

        {/* Add Modal */}
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAdd(false)}>
            <form onSubmit={handleAdd} onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
              <h2 className="text-xl font-bold">Add Testimonial</h2>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name *" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
              <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role (optional)" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} placeholder="Testimonial text *" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
              <div className="grid grid-cols-2 gap-3">
                <select value={rating} onChange={(e) => setRating(e.target.value)} className="rounded border px-3 py-2 dark:bg-gray-800">
                  <option value="5">⭐⭐⭐⭐⭐</option>
                  <option value="4">⭐⭐⭐⭐</option>
                  <option value="3">⭐⭐⭐</option>
                  <option value="2">⭐⭐</option>
                  <option value="1">⭐</option>
                </select>
                <input type="text" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source" className="rounded border px-3 py-2 dark:bg-gray-800" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Add</button>
              </div>
            </form>
          </div>
        )}

        {/* Embed Modal */}
        {showEmbed && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowEmbed(false)}>
            <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg shadow-xl space-y-4">
              <h2 className="text-xl font-bold">Embed Code</h2>
              <p className="text-sm text-gray-500">Copy this to embed featured testimonials on your website.</p>
              <pre className="bg-gray-900 text-green-400 rounded-lg p-4 text-xs overflow-x-auto max-h-60">
{`<div id="testimonials" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;font-family:system-ui">
${testimonials.filter(t => t.featured).map(t => `  <div style="background:white;border-radius:12px;padding:20px;border:1px solid #e5e7eb">
    <p style="font-weight:600">${t.name}</p>
    <p style="color:#6b7280;font-size:14px;margin:8px 0">"${t.content}"</p>
    <p style="font-size:12px">${"⭐".repeat(t.rating)}</p>
  </div>`).join("\n")}
</div>`}
              </pre>
              <button onClick={() => setShowEmbed(false)} className="px-4 py-2 border rounded-lg">Close</button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

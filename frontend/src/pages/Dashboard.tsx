import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase";
import { useRequireAuth } from "@/contexts/AuthContext";
import { Role } from "@/types/auth.types";

/** Notices */
type Notice = {
  id: string;
  title: string;
  date: string;
  tag?: "Info" | "Update" | "Event" | "Alert" | null;
  description?: string | null;
  href?: string | null;
};

/** Documents (Downloads) */
type Doc = {
  id: string;
  title: string;
  description?: string | null;
  file_type?: string | null;
  file_size?: string | null;
  last_updated?: string | null;
  storage_path: string; // e.g. "pdfs/1700000000_myfile.pdf"
  category: "admission" | "academic" | "info" | "notice";
  is_new: boolean;
};

/** Gallery Images */
type GImage = {
  id: string;
  category: "campus" | "classrooms" | "events" | "Trips" | "More";
  src: string; // e.g. "gallery/1700000000_myimg.jpg"
  alt?: string | null;
  caption?: string | null;
};

/* ============================================================
   NOTICES MANAGER (unchanged logic, tiny refactor for clarity)
   ============================================================ */
function NoticesManager() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [form, setForm] = useState({
    title: "",
    tag: "" as Notice["tag"],
    description: "",
    href: "",
  });
  const [editing, setEditing] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    const { data, error } = await supabase
      .from("notices")
      .select("*")
      .order("date", { ascending: false });
    if (error) setErr(error.message);
    setNotices((data || []) as any);
  };
  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      title: form.title,
      tag: form.tag || null,
      description: form.description || null,
      href: form.href || null,
    };
    if (editing) {
      await supabase.from("notices").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("notices").insert(payload);
    }
    setForm({ title: "", tag: "", description: "", href: "" });
    setEditing(null);
    await load();
    setLoading(false);
  };

  const handleEdit = (n: Notice) => {
    setEditing(n);
    setForm({
      title: n.title,
      tag: n.tag || "",
      description: n.description || "",
      href: n.href || "",
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this notice?")) return;
    await supabase.from("notices").delete().eq("id", id);
    await load();
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Form card */}
      <div className="rounded-2xl border border-border bg-card shadow-soft">
        <div className="p-5 border-b border-border">
          <h3 className="text-lg font-semibold">
            {editing ? "Edit Notice" : "Add Notice"}
          </h3>
          <p className="text-sm text-muted-foreground">
            Publish updates, events, and alerts visible to everyone.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium">Title</label>
            <input
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="e.g. Annual Sports Day"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Tag</label>
              <select
                value={form.tag || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, tag: e.target.value as any }))
                }
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">None</option>
                <option value="Info">Info</option>
                <option value="Update">Update</option>
                <option value="Event">Event</option>
                <option value="Alert">Alert</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Link (optional)</label>
              <input
                value={form.href}
                onChange={(e) =>
                  setForm((p) => ({ ...p, href: e.target.value }))
                }
                placeholder="https://example.com/details"
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Write a short description..."
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={loading}>
              {editing ? "Update Notice" : "Publish Notice"}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditing(null);
                  setForm({ title: "", tag: "", description: "", href: "" });
                }}
              >
                Cancel
              </Button>
            )}
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
        </form>
      </div>

      {/* List card */}
      <div className="rounded-2xl border border-border bg-card shadow-soft">
        <div className="p-5 border-b border-border">
          <h3 className="text-lg font-semibold">Existing Notices</h3>
          <p className="text-sm text-muted-foreground">
            Click “Edit” to modify any notice, or “Delete” to remove it.
          </p>
        </div>
        <ul className="p-5 space-y-4">
          {notices.length === 0 && (
            <li className="text-sm text-muted-foreground">No notices yet.</li>
          )}
          {notices.map((n) => (
            <li
              key={n.id}
              className="rounded-lg border border-border p-4 hover:bg-muted/30 transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium">{n.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(n.date).toLocaleString()}{" "}
                    {n.tag ? `• ${n.tag}` : ""}
                  </div>
                  {n.description && (
                    <p className="text-sm mt-2">{n.description}</p>
                  )}
                  {n.href && (
                    <a
                      href={n.href}
                      className="text-sm text-primary underline mt-2 inline-block"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Read more
                    </a>
                  )}
                </div>
                <div className="shrink-0 flex gap-2">
                  <Button variant="outline" onClick={() => handleEdit(n)}>
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleDelete(n.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ============================================================
   DOCUMENTS MANAGER (PDF uploads to Storage + "documents" table)
   ============================================================ */
function DocumentsManager() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [meta, setMeta] = useState<
    Pick<Doc, "title" | "description" | "category" | "is_new">
  >({
    title: "",
    description: "",
    category: "admission",
    is_new: true,
  });
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    setErr("");
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false } as any);
    if (error) setErr(error.message);
    setDocs((data || []) as any);
  };
  useEffect(() => {
    load();
  }, []);

  const publicUrlOf = (d: Doc) => {
    const key = d.storage_path.replace("pdfs/", "");
    return supabase.storage.from("pdfs").getPublicUrl(key).data.publicUrl;
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) return alert("Please choose a PDF file.");
    if (file.type !== "application/pdf") {
      return alert("Only PDF files are allowed.");
    }

    setLoading(true);
    try {
      const safeName = `${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
      // 1) upload to Storage
      const { error: upErr } = await supabase.storage
        .from("pdfs")
        .upload(safeName, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: "application/pdf",
        });
      if (upErr) throw upErr;

      // 2) insert metadata row
      const row: Partial<Doc> = {
        title: meta.title,
        description: meta.description || null,
        file_type: "PDF",
        file_size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        last_updated: new Date().toISOString().slice(0, 10),
        storage_path: `pdfs/${safeName}`,
        category: meta.category,
        is_new: meta.is_new,
      };
      const { error: insErr } = await supabase.from("documents").insert(row);
      if (insErr) throw insErr;

      // 3) reset + reload
      if (fileRef.current) fileRef.current.value = "";
      setMeta({
        title: "",
        description: "",
        category: "admission",
        is_new: true,
      });
      await load();
      alert("Uploaded!");
    } catch (e: any) {
      console.error(e);
      setErr(e.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (d: Doc) => {
    if (!confirm("Delete this document?")) return;
    // remove from storage (best-effort)
    try {
      const key = d.storage_path.replace("pdfs/", "");
      await supabase.storage.from("pdfs").remove([key]);
    } catch {}
    // remove DB row
    await supabase.from("documents").delete().eq("id", d.id);
    await load();
  };

  return (
    <section className="mt-10 rounded-2xl border border-border bg-card shadow-soft">
      <div className="p-5 border-b border-border">
        <h3 className="text-lg font-semibold">Documents (Downloads)</h3>
        <p className="text-sm text-muted-foreground">
          Upload PDFs to the public Downloads page.
        </p>
      </div>

      {/* Upload form */}
      <form
        onSubmit={handleUpload}
        className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div>
          <label className="text-sm font-medium">Title</label>
          <input
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={meta.title}
            onChange={(e) => setMeta((p) => ({ ...p, title: e.target.value }))}
            placeholder="Fee Structure 2024–25"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">Category</label>
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={meta.category}
            onChange={(e) =>
              setMeta((p) => ({
                ...p,
                category: e.target.value as Doc["category"],
              }))
            }
          >
            <option value="admission">Admission</option>
            <option value="academic">Academic</option>
            <option value="info">Info</option>
            <option value="notice">Notice</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium">Description (optional)</label>
          <textarea
            rows={3}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={meta.description || ""}
            onChange={(e) =>
              setMeta((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="Short summary shown on the Downloads page"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Mark as NEW</label>
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={meta.is_new ? "yes" : "no"}
            onChange={(e) =>
              setMeta((p) => ({ ...p, is_new: e.target.value === "yes" }))
            }
          >
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">PDF file</label>
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            className="mt-1 block w-full text-sm"
            required
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? "Uploading…" : "Upload PDF"}
          </Button>
          {err && <span className="text-sm text-destructive">{err}</span>}
        </div>
      </form>

      {/* List */}
      <div className="p-5 border-t border-border">
        <h4 className="font-semibold mb-3">Existing documents</h4>
        <ul className="space-y-3">
          {docs.length === 0 && (
            <li className="text-sm text-muted-foreground">No documents yet.</li>
          )}
          {docs.map((d) => (
            <li
              key={d.id}
              className="rounded-lg border border-border p-3 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="font-medium">
                  {d.title}{" "}
                  <span className="text-xs text-muted-foreground">
                    • {d.category}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {d.file_type || "PDF"} • {d.file_size || "—"}{" "}
                  {d.is_new ? " • NEW" : ""}{" "}
                  {d.last_updated ? ` • Updated ${d.last_updated}` : ""}
                </div>
                <a
                  className="text-xs text-primary underline"
                  href={publicUrlOf(d)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open
                </a>
              </div>
              <div className="shrink-0">
                <Button variant="destructive" onClick={() => handleDelete(d)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ============================================================
   GALLERY MANAGER (image uploads to Storage + "gallery_images")
   ============================================================ */
function GalleryManager() {
  const [imgs, setImgs] = useState<GImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [meta, setMeta] = useState<
    Pick<GImage, "category" | "alt" | "caption">
  >({
    category: "campus",
    alt: "",
    caption: "",
  });
  const filesRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    setErr("");
    console.log("[GalleryManager] Loading images from database...");
    const { data, error } = await supabase
      .from("gallery_images")
      .select("*")
      .order("created_at", { ascending: false } as any);
    if (error) {
      console.error("[GalleryManager] Error loading images:", error);
      setErr(error.message);
    } else {
      console.log(`[GalleryManager] Loaded ${data?.length || 0} images`);
      setImgs((data || []) as any);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const publicUrl = (src: string) => {
    // Handle both "gallery/filename" and just "filename" formats
    const key = src.replace(/^gallery\//, "");
    const url = supabase.storage.from("gallery").getPublicUrl(key).data.publicUrl;
    console.log(`[GalleryManager] Generated public URL for ${src}: ${url}`);
    return url;
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const files = filesRef.current?.files;
    if (!files || files.length === 0) return alert("Choose 1 or more images.");

    setLoading(true);
    try {
      console.log(`[GalleryManager] Starting upload of ${files.length} file(s)`);
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          console.warn(`[GalleryManager] Skipped non-image file: ${file.name}`);
          alert(`Skipped non-image file: ${file.name}`);
          continue;
        }
        const safeName = `${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
        console.log(`[GalleryManager] Uploading ${file.name} as ${safeName}`);
        
        // 1) upload to storage
        const { error: upErr } = await supabase.storage
          .from("gallery")
          .upload(safeName, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });
        if (upErr) {
          console.error(`[GalleryManager] Storage upload error for ${safeName}:`, upErr);
          throw upErr;
        }
        console.log(`[GalleryManager] Successfully uploaded ${safeName} to storage`);

        // 2) insert metadata row
        const row: Partial<GImage> = {
          category: meta.category,
          alt: meta.alt || null,
          caption: meta.caption || null,
          src: `gallery/${safeName}`,
        };
        console.log(`[GalleryManager] Inserting metadata for ${safeName}:`, row);
        const { error: insErr } = await supabase
          .from("gallery_images")
          .insert(row);
        if (insErr) {
          console.error(`[GalleryManager] Database insert error for ${safeName}:`, insErr);
          throw insErr;
        }
        console.log(`[GalleryManager] Successfully saved metadata for ${safeName}`);
      }

      // reset and reload
      if (filesRef.current) filesRef.current.value = "";
      setMeta({ category: meta.category, alt: "", caption: "" });
      await load();
      alert("Uploaded image(s)!");
    } catch (e: any) {
      console.error(e);
      setErr(e.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (g: GImage) => {
    if (!confirm("Delete this image?")) return;
    // remove from storage (best-effort)
    try {
      const key = g.src.replace("gallery/", "");
      await supabase.storage.from("gallery").remove([key]);
    } catch {}
    // remove DB row
    await supabase.from("gallery_images").delete().eq("id", g.id);
    await load();
  };

  // group for preview
  const grouped = useMemo(() => {
    const m: Record<GImage["category"], GImage[]> = {
      campus: [],
      classrooms: [],
      events: [],
      Trips: [],
      More: [],
    };
    imgs.forEach((x) => m[x.category]?.push(x));
    return m;
  }, [imgs]);

  return (
    <section className="mt-10 rounded-2xl border border-border bg-card shadow-soft">
      <div className="p-5 border-b border-border">
        <h3 className="text-lg font-semibold">Gallery</h3>
        <p className="text-sm text-muted-foreground">
          Upload images to show on the gallery page.
        </p>
      </div>

      {/* Upload form */}
      <form
        onSubmit={handleUpload}
        className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div>
          <label className="text-sm font-medium">Category</label>
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={meta.category}
            onChange={(e) =>
              setMeta((p) => ({
                ...p,
                category: e.target.value as GImage["category"],
              }))
            }
          >
            <option value="campus">Campus & Buildings</option>
            <option value="classrooms">Classrooms & Labs</option>
            <option value="events">Events & Activities</option>
            <option value="Trips">Trips</option>
            <option value="More">More Images</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Alt text (optional)</label>
          <input
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={meta.alt || ""}
            onChange={(e) => setMeta((p) => ({ ...p, alt: e.target.value }))}
            placeholder="Describe the image"
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium">Caption (optional)</label>
          <input
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={meta.caption || ""}
            onChange={(e) =>
              setMeta((p) => ({ ...p, caption: e.target.value }))
            }
            placeholder="Shown on image overlay"
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium">Image files</label>
          <input
            ref={filesRef}
            type="file"
            accept="image/*"
            multiple
            className="mt-1 block w-full text-sm"
            required
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? "Uploading…" : "Upload Image(s)"}
          </Button>
          {err && <span className="text-sm text-destructive">{err}</span>}
        </div>
      </form>

      {/* Thumbnails */}
      <div className="p-5 border-t border-border space-y-8">
        {(
          [
            "campus",
            "classrooms",
            "events",
            "Trips",
            "More",
          ] as GImage["category"][]
        ).map((cat) => (
          <div key={cat}>
            <div className="font-semibold mb-3">{cat}</div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {grouped[cat]?.map((g) => (
                <div
                  key={g.id}
                  className="relative rounded-lg overflow-hidden border"
                >
                  <img
                    src={publicUrl(g.src)}
                    alt={g.alt || ""}
                    className="w-full h-28 object-cover"
                  />
                  <div className="p-2 text-xs line-clamp-2">
                    {g.caption || g.alt || ""}
                  </div>
                  <div className="p-2 pt-0">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(g)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
              {grouped[cat]?.length === 0 && (
                <div className="text-sm text-muted-foreground">No images</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================== PAGE ================== */
export default function Dashboard() {
  const { user, logout } = useRequireAuth(); // Auto-redirects if not authenticated
  
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (!user) return null; // useRequireAuth will handle redirect

  return (
    <div className="mt-24 container px-4">
      {/* hero */}
      <div className="rounded-2xl bg-gradient-to-r from-forest-green/90 to-soft-green/80 text-white p-6 shadow-medium">
        <h1 className="text-2xl md:text-3xl font-bold">
          Welcome back, {user.username}!
        </h1>
        <p className="text-sm md:text-base mt-1">
          You're signed in as <b>{user.role}</b>.
        </p>
        <div className="mt-4">
          <Button variant="secondary" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>

      {user.role === "admin" ? (
        <>
          <NoticesManager />
          <DocumentsManager />
          <GalleryManager />
        </>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h3 className="font-semibold">My Classes</h3>
            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
              <li>Mathematics</li>
              <li>Science</li>
              <li>English</li>
              <li>History</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h3 className="font-semibold">Assignments</h3>
            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
              <li>Math Problem Set — Due Nov 15</li>
              <li>Science Report — Due Nov 18</li>
              <li>English Essay — Due Nov 20</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h3 className="font-semibold">Grades</h3>
            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
              <li>Mathematics: A-</li>
              <li>Science: B+</li>
              <li>English: A</li>
              <li>History: B+</li>
            </ul>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

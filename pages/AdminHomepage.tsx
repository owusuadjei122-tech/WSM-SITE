import React, { useEffect, useState } from 'react';
import { DEFAULT_HOMEPAGE_CONTENT, fetchHomepageContent, HomepageContent, saveHomepageContent, uploadHomepageMedia } from '../lib/siteContent';

const AdminHomepage: React.FC = () => {
  const [content, setContent] = useState<HomepageContent>(() => structuredClone(DEFAULT_HOMEPAGE_CONTENT));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHomepageContent().then(setContent).finally(() => setLoading(false));
  }, []);

  const uploadMany = async (files: FileList | null, onUploaded: (urls: string[]) => void) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) urls.push(await uploadHomepageMedia(file));
      onUploaded(urls);
      setNotice(`${urls.length} file${urls.length === 1 ? '' : 's'} uploaded. Save homepage content to publish the changes.`);
    } catch (uploadError: any) {
      setError(uploadError?.message || 'Media upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await saveHomepageContent(content);
      setNotice('Homepage content saved.');
    } catch (saveError: any) {
      setError(saveError?.message || 'Could not save homepage content.');
    } finally {
      setSaving(false);
    }
  };

  const updateInvitation = (index: number, patch: Partial<HomepageContent['invitations'][number]>) => {
    setContent((current) => ({
      ...current,
      invitations: current.invitations.map((invitation, itemIndex) => itemIndex === index ? { ...invitation, ...patch } : invitation),
    }));
  };

  if (loading) return <div className="mx-auto max-w-7xl px-6 py-20 text-sm text-slate-500">Loading homepage content…</div>;

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-5 py-10 md:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-700">Admin dashboard</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950">Homepage content</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">Manage the hero media, About photos, Recent Gallery, and invitation cards shown on the homepage.</p>
        </div>
        <a href="/#/admin/dashboard" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Manage programs</a>
      </header>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}

      <form onSubmit={save} className="space-y-8">
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div><h2 className="text-xl font-bold">Hero section</h2><p className="mt-1 text-sm text-slate-500">Choose an image or a looping background video, and edit the heading and tagline.</p></div>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block space-y-2 text-sm font-semibold">Headline<textarea rows={3} value={content.hero.headline.replace('\\n', '\n')} onChange={(e) => setContent((c) => ({ ...c, hero: { ...c.hero, headline: e.target.value.replace(/\n/g, '\\n') } }))} className="w-full rounded-xl border-slate-300 font-normal" /></label>
            <label className="block space-y-2 text-sm font-semibold">Tagline<input value={content.hero.tagline} onChange={(e) => setContent((c) => ({ ...c, hero: { ...c.hero, tagline: e.target.value } }))} className="w-full rounded-xl border-slate-300 font-normal" /></label>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <h3 className="font-semibold">Hero image</h3>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={(e) => uploadMany(e.target.files, ([imageUrl]) => setContent((c) => ({ ...c, hero: { ...c.hero, imageUrl } })))} className="block w-full text-sm" />
              <img src={content.hero.imageUrl} alt="Hero preview" className="h-36 w-full rounded-lg object-cover" />
            </div>
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Optional hero video</h3>{content.hero.videoUrl && <button type="button" onClick={() => setContent((c) => ({ ...c, hero: { ...c.hero, videoUrl: '' } }))} className="text-xs font-semibold text-red-700">Remove video</button>}</div>
              <input type="file" accept="video/mp4,video/webm,video/quicktime" disabled={uploading} onChange={(e) => uploadMany(e.target.files, ([videoUrl]) => setContent((c) => ({ ...c, hero: { ...c.hero, videoUrl } })))} className="block w-full text-sm" />
              <p className="text-xs text-slate-500">MP4 or WebM, up to 50 MB. The video plays muted and loops behind the hero text.</p>
              {content.hero.videoUrl && <video src={content.hero.videoUrl} className="h-36 w-full rounded-lg object-cover" muted controls />}
            </div>
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">About section photos</h2><p className="mt-1 text-sm text-slate-500">Photos scroll inside the About card. Add as many as you like.</p></div><label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Add photos<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={uploading} onChange={(e) => uploadMany(e.target.files, (urls) => setContent((c) => ({ ...c, aboutImages: [...c.aboutImages, ...urls] })))} /></label></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {content.aboutImages.map((imageUrl, index) => <figure key={`${imageUrl}-${index}`} className="relative overflow-hidden rounded-xl"><img src={imageUrl} alt={`About section photo ${index + 1}`} className="aspect-[4/3] w-full object-cover" /><button type="button" aria-label={`Remove About photo ${index + 1}`} onClick={() => setContent((c) => ({ ...c, aboutImages: c.aboutImages.filter((_, i) => i !== index) }))} className="absolute right-2 top-2 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-red-700 shadow">Remove</button></figure>)}
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div><h2 className="text-xl font-bold">Invitation cards</h2><p className="mt-1 text-sm text-slate-500">Change the card image, title, button label, and destination.</p></div>
          <div className="grid gap-4 lg:grid-cols-3">
            {content.invitations.map((invitation, index) => <article key={index} className="space-y-3 rounded-xl border border-slate-200 p-4">
              <img src={invitation.imageUrl} alt={`${invitation.title} preview`} className="h-32 w-full rounded-lg object-cover" />
              <input aria-label={`Card ${index + 1} title`} value={invitation.title} onChange={(e) => updateInvitation(index, { title: e.target.value })} placeholder="Card title" className="w-full rounded-lg border-slate-300 text-sm" />
              <input aria-label={`Card ${index + 1} button label`} value={invitation.cta} onChange={(e) => updateInvitation(index, { cta: e.target.value })} placeholder="Button label" className="w-full rounded-lg border-slate-300 text-sm" />
              <input aria-label={`Card ${index + 1} link`} value={invitation.to} onChange={(e) => updateInvitation(index, { to: e.target.value })} placeholder="Link, e.g. /visit" className="w-full rounded-lg border-slate-300 text-sm" />
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={(e) => uploadMany(e.target.files, ([imageUrl]) => updateInvitation(index, { imageUrl }))} className="block w-full text-xs" />
            </article>)}
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">Recent Gallery</h2><p className="mt-1 text-sm text-slate-500">Add as many photos as you need; they appear in the moving homepage gallery.</p></div><label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Add photos<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={uploading} onChange={(e) => uploadMany(e.target.files, (urls) => setContent((c) => ({ ...c, gallery: [...c.gallery, ...urls.map((imageUrl) => ({ id: crypto.randomUUID(), imageUrl, alt: 'Well of Salvation Ministries gallery photo' }))] })))} /></label></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {content.gallery.map((photo, index) => <article key={photo.id} className="space-y-2 rounded-xl border border-slate-200 p-2"><div className="relative"><img src={photo.imageUrl} alt={photo.alt} className="aspect-[4/3] w-full rounded-lg object-cover" /><button type="button" onClick={() => setContent((c) => ({ ...c, gallery: c.gallery.filter((item) => item.id !== photo.id) }))} className="absolute right-2 top-2 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-red-700 shadow">Remove</button></div><input aria-label={`Gallery photo ${index + 1} description`} value={photo.alt} onChange={(e) => setContent((c) => ({ ...c, gallery: c.gallery.map((item) => item.id === photo.id ? { ...item, alt: e.target.value } : item) }))} className="w-full rounded-lg border-slate-300 text-xs" /></article>)}
          </div>
        </section>

        <div className="sticky bottom-4 flex justify-end"><button type="submit" disabled={saving || uploading} className="rounded-xl bg-indigo-900 px-7 py-3 font-bold text-white shadow-lg disabled:opacity-60">{saving ? 'Saving…' : uploading ? 'Uploading…' : 'Save homepage content'}</button></div>
      </form>
    </main>
  );
};

export default AdminHomepage;

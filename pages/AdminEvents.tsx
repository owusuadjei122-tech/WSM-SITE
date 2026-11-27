import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ALLOWED_EVENT_IMAGE_TYPES,
  createProgram,
  deleteProgram,
  EVENT_IMAGE_MAX_SIZE,
  fetchAllPrograms,
  formatEventBadge,
  formatProgramTime,
  PROGRAM_STATUSES,
  PROGRAM_TYPES,
  toggleProgramFeatured,
  updateProgram,
  uploadProgramImage,
} from '../lib/events';
import { getAdminAuthDebug, getSupabaseClient, isCurrentUserAdmin, isSupabaseConfigured } from '../lib/supabase';
import { ProgramRow, ProgramStatus, ProgramType, ServiceDay } from '../types';

type ProgramFormState = {
  title: string;
  description: string;
  location: string;
  date: string;
  start_time: string;
  end_time: string;
  flyer_image_url: string;
  program_type: ProgramType;
  service_day: ServiceDay | '';
  status: ProgramStatus;
  is_featured: boolean;
};

const toDateTimeIso = (date: string, time?: string) => {
  const safeTime = time || '00:00';
  return `${date}T${safeTime.length === 5 ? `${safeTime}:00` : safeTime}`;
};

const initialForm: ProgramFormState = {
  title: '',
  description: '',
  location: '',
  date: '',
  start_time: '',
  end_time: '',
  flyer_image_url: '',
  program_type: 'service',
  service_day: '',
  status: 'draft',
  is_featured: false,
};

const SERVICE_DAYS: ServiceDay[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const todayIsoLocal = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const AdminEvents: React.FC = () => {
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [authorizing, setAuthorizing] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authDebug, setAuthDebug] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProgramFormState>(initialForm);
  const [selectedFlyerFile, setSelectedFlyerFile] = useState<File | null>(null);

  const selectedProgram = useMemo(
    () => programs.find((item) => item.id === selectedId) || null,
    [programs, selectedId]
  );

  const loadPrograms = async () => {
    if (!isSupabaseConfigured || !isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllPrograms();
      setPrograms(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to load programs');
    } finally {
      setLoading(false);
    }
  };

  const refreshAuthState = async () => {
    if (!isSupabaseConfigured) {
      setAuthorizing(false);
      return;
    }

    const admin = await isCurrentUserAdmin();
    const debug = await getAdminAuthDebug();
    setIsAdmin(admin);
    setAuthDebug(debug);
    setAuthorizing(false);
  };

  useEffect(() => {
    refreshAuthState();

    if (!isSupabaseConfigured) return;
    const supabase = getSupabaseClient();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      refreshAuthState();
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authorizing) loadPrograms();
  }, [authorizing, isAdmin]);

  useEffect(() => {
    if (!selectedProgram) return;
    const existingFlyerUrl = selectedProgram.flyer_image_url || '';
    setForm({
      title: selectedProgram.title,
      description: selectedProgram.description,
      location: selectedProgram.location,
      date: selectedProgram.date,
      start_time: selectedProgram.start_time || '',
      end_time: selectedProgram.end_time || '',
      flyer_image_url: existingFlyerUrl,
      program_type: selectedProgram.program_type,
      service_day: selectedProgram.service_day || '',
      status: selectedProgram.status,
      is_featured: selectedProgram.is_featured,
    });
  }, [selectedProgram]);

  const resetForm = () => {
    setSelectedId(null);
    setForm(initialForm);
    setSelectedFlyerFile(null);
  };

  const uploadSelectedFlyerImage = async (file: File): Promise<string> => {
    if (!ALLOWED_EVENT_IMAGE_TYPES.includes(file.type)) {
      setError('Invalid file type. Allowed: JPG, PNG, WebP.');
      throw new Error('Invalid file type. Allowed: JPG, PNG, WebP.');
    }
    if (file.size > EVENT_IMAGE_MAX_SIZE) {
      setError('Image too large. Max size is 5MB.');
      throw new Error('Image too large. Max size is 5MB.');
    }

    setImageUploading(true);
    setUploadProgress(10);
    setError(null);
    try {
      setUploadProgress(35);
      const publicUrl = await uploadProgramImage(file);
      setUploadProgress(85);
      setUploadProgress(100);
      return publicUrl;
    } catch (e: any) {
      setError(e?.message || 'Failed to upload image');
      setUploadProgress(0);
      throw e;
    } finally {
      setImageUploading(false);
      setTimeout(() => setUploadProgress(0), 600);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!authDebug?.hasSession) {
      setError('You must be signed in to Supabase before creating or editing programs.');
      return;
    }

    if (form.program_type === 'service' && !form.service_day) {
      setError('Service day is required for program type "service".');
      return;
    }

    if (imageUploading) {
      setError('Please wait for the image upload to finish before publishing.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // Single source of truth: database flyer_image_url.
      // Logical flow: Upload -> Get public URL -> Save -> Validate -> Publish
      let effectiveFlyerUrl = (form.flyer_image_url || selectedProgram?.flyer_image_url || '').trim();

      if (selectedFlyerFile) {
        effectiveFlyerUrl = await uploadSelectedFlyerImage(selectedFlyerFile);
        setForm((prev) => ({ ...prev, flyer_image_url: effectiveFlyerUrl }));
      }

      if (form.status === 'published' && !effectiveFlyerUrl) {
        setError('A flyer image is required before publishing.');
        return;
      }

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        type: form.program_type,
        start_datetime: toDateTimeIso(form.date, form.start_time),
        end_datetime: form.end_time ? toDateTimeIso(form.date, form.end_time) : null,
        date: form.date,
        start_time: form.start_time || null,
        end_time: form.end_time || null,
        flyer_image_url: effectiveFlyerUrl || null,
        program_type: form.program_type,
        service_day: form.program_type === 'service' ? (form.service_day as ServiceDay) : null,
        is_featured: form.is_featured,
        status: form.status,
      };

      if (selectedId) {
        await updateProgram(selectedId, payload);
      } else {
        await createProgram(payload);
      }

      await loadPrograms();
      setAuthNotice(selectedFlyerFile ? 'Program saved and flyer uploaded successfully.' : null);
      resetForm();
    } catch (err: any) {
      setError(err?.message || 'Failed to save program');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!authDebug?.hasSession) {
      setError('You must be signed in to Supabase before deleting programs.');
      return;
    }

    if (!window.confirm('Delete this program?')) return;
    setError(null);
    try {
      await deleteProgram(id);
      await loadPrograms();
      if (selectedId === id) resetForm();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete program');
    }
  };

  const onToggleFeatured = async (program: ProgramRow) => {
    if (!authDebug?.hasSession) {
      setError('You must be signed in to Supabase before updating programs.');
      return;
    }

    setError(null);
    try {
      await toggleProgramFeatured(program.id, !program.is_featured);
      await loadPrograms();
    } catch (err: any) {
      setError(err?.message || 'Failed to update featured status');
    }
  };

  const onAuthSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;
    setAuthLoading(true);
    setAuthNotice(null);
    setError(null);
    try {
      const supabase = getSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
      if (signInError) throw signInError;

      setAuthNotice('Signed in successfully.');
      setAuthPassword('');
      await refreshAuthState();
      await loadPrograms();
    } catch (err: any) {
      setError(err?.message || 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const onAuthSignOut = async () => {
    if (!isSupabaseConfigured) return;
    setAuthLoading(true);
    setError(null);
    setAuthNotice(null);
    try {
      const supabase = getSupabaseClient();
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;

      setAuthNotice('Signed out successfully.');
      setPrograms([]);
      await refreshAuthState();
    } catch (err: any) {
      setError(err?.message || 'Sign-out failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-3xl font-black">Admin — Programs CMS</h1>
        <Link to="/admin/content" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-indigo-900 hover:bg-indigo-50">Homepage content</Link>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 p-4 text-sm">{error}</div>}
      {authNotice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 p-4 text-sm">{authNotice}</div>}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-black">Supabase Admin Session</h2>
          {authDebug?.hasSession ? (
            <button type="button" onClick={onAuthSignOut} disabled={authLoading} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold disabled:opacity-60">
              {authLoading ? 'Processing...' : 'Sign Out'}
            </button>
          ) : null}
        </div>

        {!authDebug?.hasSession && (
          <form onSubmit={onAuthSignIn} className="grid md:grid-cols-3 gap-3 items-end">
            <input className="w-full rounded-xl border-slate-300" type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="Admin email" required />
            <input className="w-full rounded-xl border-slate-300" type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Password" required />
            <button type="submit" disabled={authLoading} className="w-full rounded-xl py-3 font-bold bg-primary text-white disabled:opacity-60">
              {authLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        )}
      </div>

      {authorizing && <div className="rounded-xl border border-slate-200 bg-white dark:bg-slate-900 p-5 text-sm">Checking admin access...</div>}

      {!authorizing && !isAdmin && (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 p-5 text-sm font-semibold">
          Access denied. Admin role is required for programs management.
        </div>
      )}

      {!authorizing && isAdmin && (
        <div className="grid lg:grid-cols-5 gap-8 items-start">
          <form onSubmit={onSubmit} className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-xl">{selectedId ? 'Edit Program' : 'Add Program'}</h2>
              {selectedId && <button type="button" onClick={resetForm} className="text-sm text-primary font-semibold">New Program</button>}
            </div>

            <input className="w-full rounded-xl border-slate-300" placeholder="Program Title" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
            <select className="w-full rounded-xl border-slate-300" value={form.program_type} onChange={(e) => setForm((p) => ({ ...p, program_type: e.target.value as ProgramType, service_day: e.target.value === 'service' ? p.service_day : '' }))}>
              {PROGRAM_TYPES.map((type) => <option key={type} value={type}>{type.replace('_', ' ')}</option>)}
            </select>

            {form.program_type === 'service' && (
              <select className="w-full rounded-xl border-slate-300" value={form.service_day} onChange={(e) => setForm((p) => ({ ...p, service_day: e.target.value as ServiceDay }))} required>
                <option value="">Select service day</option>
                {SERVICE_DAYS.map((day) => <option key={day} value={day}>{day}</option>)}
              </select>
            )}

            <textarea className="w-full rounded-xl border-slate-300 min-h-24" placeholder="Description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} required />
            <input className="w-full rounded-xl border-slate-300" placeholder="Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} required />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input className="w-full rounded-xl border-slate-300" type="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} required />
              <input className="w-full rounded-xl border-slate-300" type="time" value={form.start_time} onChange={(e) => setForm((p) => ({ ...p, start_time: e.target.value }))} />
              <input className="w-full rounded-xl border-slate-300" type="time" value={form.end_time} onChange={(e) => setForm((p) => ({ ...p, end_time: e.target.value }))} />
            </div>

            <select className="w-full rounded-xl border-slate-300" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ProgramStatus }))}>
              {PROGRAM_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setSelectedFlyerFile(file);
                if (file) {
                  setError(null);
                }
              }}
              className="w-full text-sm"
            />
            <p className="text-xs text-slate-500">
              {selectedFlyerFile
                ? `Selected: ${selectedFlyerFile.name}. Image uploads when you save.`
                : form.flyer_image_url
                  ? 'Using the currently saved flyer image.'
                  : 'No flyer selected yet.'}
            </p>
            {imageUploading && <p className="text-xs text-gray-500">Uploading image...</p>}
            {imageUploading && (
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
              </div>
            )}
            {form.flyer_image_url && (
              <img
                src={form.flyer_image_url}
                alt="Flyer preview"
                className="w-full h-40 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
              />
            )}

            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))} />
              Featured program
            </label>

            <button disabled={saving || !isSupabaseConfigured} className="w-full rounded-xl py-3 font-bold bg-primary text-white disabled:opacity-60">
              {saving ? 'Saving...' : selectedId ? 'Update Program' : 'Create Program'}
            </button>
          </form>

          <div className="lg:col-span-3 space-y-4">
            {loading && <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">Loading programs...</div>}

            {!loading && programs.length === 0 && <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">No programs yet.</div>}

            {!loading && programs.map((program) => {
              const badge = formatEventBadge(program.date);
              const visibleOnHomepage = program.is_featured || (program.status === 'published' && program.date >= todayIsoLocal());
              return (
                <div key={program.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex gap-4">
                  {program.flyer_image_url ? (
                    <img src={program.flyer_image_url} alt={program.title} className="w-28 h-28 rounded-xl object-cover" loading="lazy" />
                  ) : (
                    <div className="w-28 h-28 rounded-xl bg-slate-200 dark:bg-slate-800 text-[10px] font-semibold text-slate-500 flex items-center justify-center text-center px-2">
                      No flyer uploaded
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-black text-primary">{badge.month} {badge.day}</p>
                        <h3 className="text-lg font-black">{program.title}</h3>
                        <p className="text-xs uppercase text-gray-500 font-semibold tracking-wider">{program.program_type.replace('_', ' ')} {program.service_day ? `• ${program.service_day}` : ''}</p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 uppercase font-semibold">{program.status}</span>
                    </div>
                    <p className="text-sm text-gray-500">{program.location} • {formatProgramTime(program.start_time, program.end_time)}</p>
                    <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                      <span className={`px-2 py-1 rounded-full ${program.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {program.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                      <span className={`px-2 py-1 rounded-full ${visibleOnHomepage ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                        {program.is_featured ? 'Featured on Homepage' : visibleOnHomepage ? 'Shows on Homepage' : 'Not on Homepage'}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button onClick={() => setSelectedId(program.id)} className="px-3 py-2 text-sm rounded-lg border border-slate-300">Edit</button>
                      <button onClick={() => onDelete(program.id)} className="px-3 py-2 text-sm rounded-lg border border-red-300 text-red-600">Delete</button>
                      <button onClick={() => onToggleFeatured(program)} className="px-3 py-2 text-sm rounded-lg border border-amber-300 text-amber-700">{program.is_featured ? 'Unfeature' : 'Feature'}</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;

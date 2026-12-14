import React, { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { WebsiteContent } from '../../types/salon';
import { ImageUploader } from '../ui/ImageUploader';
import { SafeImage } from '../ui/SafeImage';

interface WebsiteContentViewProps {
  content: WebsiteContent;
  onSaveContent: (updated: WebsiteContent) => void;
}

export const WebsiteContentView: React.FC<WebsiteContentViewProps> = ({
  content,
  onSaveContent,
}) => {
  const [form, setForm] = useState<WebsiteContent>(content);
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.heroHeadline.trim() || !form.heroDescription.trim()) {
      setError('Homepage hero headline and description cannot be empty.');
      return;
    }
    if (!form.email.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('Contact address, phone number, and email are required.');
      return;
    }

    onSaveContent(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Website Content CMS
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Edit homepage copy, about narrative, studio contact details, and social channels for the customer website.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setForm(content);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#5A473E] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Discard Changes</span>
          </button>
          <button
            type="submit"
            form="website-content-form"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
          >
            <Check className="w-4 h-4" />
            <span>Save &amp; Publish</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          id="website-content-form"
          onSubmit={handleSave}
          className="xl:col-span-7 space-y-6"
        >
          {/* Hero Section CMS */}
          <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] pb-2 border-b border-[#EFE7DF]">
              Homepage Hero Section
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Hero Headline *
              </label>
              <input
                type="text"
                value={form.heroHeadline}
                onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Hero Description *
              </label>
              <textarea
                rows={3}
                value={form.heroDescription}
                onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <ImageUploader
              label="Homepage Hero Banner Image"
              value={form.heroImage}
              onChange={(url) => setForm({ ...form, heroImage: url })}
              aspectClass="aspect-[16/9]"
            />
          </section>

          {/* About Section CMS */}
          <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] pb-2 border-b border-[#EFE7DF]">
              About Section Content
            </h3>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">About Headline</label>
              <input
                type="text"
                value={form.aboutHeadline}
                onChange={(e) => setForm({ ...form, aboutHeadline: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                About Story / Narrative
              </label>
              <textarea
                rows={4}
                value={form.aboutContent}
                onChange={(e) => setForm({ ...form, aboutContent: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>
          </section>

          {/* Contact & Social CMS */}
          <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] pb-2 border-b border-[#EFE7DF]">
              Contact Information &amp; Social Links
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Studio Address *</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  Phone Number *
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  WhatsApp Concierge Number
                </label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  Public Contact Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  Displayed Opening Hours
                </label>
                <input
                  type="text"
                  value={form.openingHoursSummary}
                  onChange={(e) => setForm({ ...form, openingHoursSummary: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">Instagram URL</label>
                <input
                  type="url"
                  value={form.instagramUrl}
                  onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">Facebook URL</label>
                <input
                  type="url"
                  value={form.facebookUrl}
                  onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">Pinterest URL</label>
                <input
                  type="url"
                  value={form.pinterestUrl}
                  onChange={(e) => setForm({ ...form, pinterestUrl: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">YouTube URL</label>
                <input
                  type="url"
                  value={form.youtubeUrl}
                  onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
            </div>
          </section>
        </form>

        {/* Live CMS Snapshot Preview (not a customer page, strictly a compact preview card) */}
        <aside className="xl:col-span-5 bg-white border border-[#E5DCD2] rounded-xl p-5 space-y-4 sticky top-20">
          <div>
            <h3 className="text-lg font-semibold font-editorial text-[#2B1D17]">
              Website Copy Snapshot
            </h3>
            <p className="text-xs text-[#78655B]">
              Live preview of how your headline, imagery, and contact footer sync to the public site.
            </p>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#E5DCD2] bg-[#FAF7F4]">
            <div className="relative aspect-[16/9]">
              <SafeImage
                src={form.heroImage}
                alt="Hero preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B1D17]/80 via-[#2B1D17]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-[#FAF7F4]">
                <h4 className="text-lg font-semibold font-editorial leading-snug">
                  {form.heroHeadline || 'Headline preview'}
                </h4>
              </div>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <p className="text-[#5A473E] leading-relaxed">{form.heroDescription}</p>
              <div className="pt-3 border-t border-[#E5DCD2] space-y-1 text-[#6B5B53]">
                <p className="font-medium text-[#2B1D17]">{form.aboutHeadline}</p>
                <p className="line-clamp-3">{form.aboutContent}</p>
              </div>
              <div className="pt-3 border-t border-[#E5DCD2] space-y-1 font-mono text-[11px] text-[#5A473E]">
                <p>{form.address}</p>
                <p>
                  {form.phone} · WhatsApp: {form.whatsappNumber}
                </p>
                <p>{form.openingHoursSummary}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, MessageSquareQuote, RefreshCw, Star, X } from 'lucide-react';
import { CustomerReview, ReviewStatus } from '../../types/salon';
import { formatDisplayDate } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';

interface ReviewsViewProps {
  reviews: CustomerReview[];
  onUpdateReviewStatus: (id: string, status: ReviewStatus) => void;
  onToggleFeatured: (id: string) => void;
}

const API_REVIEWS = 'https://parlour-backend-a2c7.onrender.com/api/content/reviews';

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  reviews,
  onUpdateReviewStatus,
  onToggleFeatured,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | ReviewStatus>('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [liveDbReviews, setLiveDbReviews] = useState<CustomerReview[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);

  const loadLiveReviews = async () => {
    setLoadingLive(true);
    try {
      const res = await fetch(`${API_REVIEWS}?_t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;

      const mapped: CustomerReview[] = data.map((doc: any) => ({
        id: String(doc._id || doc.id),
        customerName: doc.customerName || 'Guest',
        serviceName: doc.serviceName || 'Signature Salon Ritual',
        rating: Number(doc.rating) || 5,
        description: doc.description || doc.comment || '',
        date:
          doc.date ||
          (doc.createdAt
            ? new Date(doc.createdAt).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0]),
        status: (doc.status || (doc.isApproved ? 'Approved' : 'Pending')) as ReviewStatus,
        featuredOnSite: Boolean(doc.featuredOnSite),
      }));

      setLiveDbReviews(mapped);
    } catch (err) {
      console.warn('Could not load live reviews in Admin:', err);
    } finally {
      setLoadingLive(false);
    }
  };

  useEffect(() => {
    loadLiveReviews();
    const interval = setInterval(loadLiveReviews, 10000);
    return () => clearInterval(interval);
  }, []);

  // Merge MongoDB reviews (newest first) with any local prop reviews not yet in DB
  const mergedReviews: CustomerReview[] = React.useMemo(() => {
    const map = new Map<string, CustomerReview>();
    liveDbReviews.forEach((r) => map.set(r.id, r));
    reviews.forEach((r) => {
      if (!map.has(r.id)) {
        map.set(r.id, r);
      }
    });
    return Array.from(map.values());
  }, [liveDbReviews, reviews]);

  const filtered = mergedReviews.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter
  );
  const approvedCount = mergedReviews.filter((r) => r.status === 'Approved').length;
  const pendingCount = mergedReviews.filter((r) => r.status === 'Pending').length;
  const avgRating =
    mergedReviews.length > 0
      ? (
          mergedReviews.reduce((sum, r) => sum + r.rating, 0) / mergedReviews.length
        ).toFixed(1)
      : '0.0';

  const persistReviewUpdate = async (
    rev: CustomerReview,
    payload: { status: ReviewStatus; featuredOnSite: boolean }
  ) => {
    try {
      await fetch(`${API_REVIEWS}/${encodeURIComponent(rev.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: rev.customerName,
          serviceName: rev.serviceName,
          rating: rev.rating,
          description: rev.description,
          comment: rev.description,
          date: rev.date,
          status: payload.status,
          featuredOnSite: payload.featuredOnSite,
          isApproved: payload.status === 'Approved',
        }),
      });
    } catch (err) {
      console.warn('Could not persist review update to backend:', err);
    }
  };

  const handleStatusChange = async (rev: CustomerReview, nextStatus: ReviewStatus) => {
    setSavingId(rev.id);

    const nextFeatured =
      nextStatus === 'Approved'
        ? true
        : nextStatus === 'Rejected' || nextStatus === 'Hidden'
          ? false
          : rev.featuredOnSite;

    await persistReviewUpdate(rev, {
      status: nextStatus,
      featuredOnSite: nextFeatured,
    });

    setLiveDbReviews((prev) =>
      prev.map((item) =>
        item.id === rev.id
          ? { ...item, status: nextStatus, featuredOnSite: nextFeatured }
          : item
      )
    );

    onUpdateReviewStatus(rev.id, nextStatus);
    if (nextStatus === 'Approved' && !rev.featuredOnSite) {
      onToggleFeatured(rev.id);
    } else if (nextStatus !== 'Approved' && rev.featuredOnSite) {
      onToggleFeatured(rev.id);
    }

    await loadLiveReviews();
    setSavingId(null);
  };

  const handleFeaturedToggle = async (rev: CustomerReview) => {
    setSavingId(rev.id);

    const nextFeatured = !rev.featuredOnSite;
    await persistReviewUpdate(rev, {
      status: rev.status,
      featuredOnSite: nextFeatured,
    });

    setLiveDbReviews((prev) =>
      prev.map((item) =>
        item.id === rev.id ? { ...item, featuredOnSite: nextFeatured } : item
      )
    );

    onToggleFeatured(rev.id);
    await loadLiveReviews();
    setSavingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Reviews & Feedback
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Moderate guest testimonials and control which approved reviews appear on the customer website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B5B53] bg-white border border-[#E5DCD2] rounded-xl px-4 py-2.5">
          <span>
            Average Rating:{' '}
            <strong className="font-mono tabular-nums text-[#2B1D17]">{avgRating} / 5.0</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Pending:{' '}
            <strong className="font-mono tabular-nums text-[#8C5A18]">{pendingCount}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Approved on Site:{' '}
            <strong className="font-mono tabular-nums text-[#216142]">{approvedCount}</strong>
          </span>
          <button
            type="button"
            onClick={loadLiveReviews}
            disabled={loadingLive}
            title="Refresh customer reviews"
            className="ml-1 inline-flex items-center gap-1 text-[#9B6364] hover:text-[#2B1D17] font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingLive ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2] w-fit">
        {(['all', 'Pending', 'Approved', 'Rejected', 'Hidden'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              statusFilter === tab
                ? 'bg-white text-[#2B1D17] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2B1D17]'
            }`}
          >
            {tab === 'all' ? 'All Reviews' : tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title="No reviews in this queue"
          description="Switch the status filter to inspect other client reviews."
          actionLabel="Show All Reviews"
          onAction={() => setStatusFilter('all')}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((rev) => {
            const isBusy = savingId === rev.id;
            return (
              <article
                key={rev.id}
                className="bg-white border border-[#E5DCD2] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-semibold text-[#2B1D17]">
                      {rev.customerName}
                    </span>
                    <span className="text-xs text-[#78655B]">· {rev.serviceName}</span>
                    <span className="text-xs font-mono text-[#8B766B]">
                      · {formatDisplayDate(rev.date)}
                    </span>
                    <StatusBadge status={rev.status} />
                  </div>

                  <div className="flex items-center gap-1" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-[#B57C7D] text-[#B57C7D]'
                            : 'text-[#DED3C8]'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-sm text-[#5A473E] leading-relaxed">{rev.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rev.status === 'Approved' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleFeaturedToggle(rev)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors disabled:opacity-60 ${
                        rev.featuredOnSite
                          ? 'bg-[#3D2720] text-white border-[#3D2720]'
                          : 'bg-[#FAF7F4] text-[#5A473E] border-[#DED3C8] hover:bg-[#F5EFE9]'
                      }`}
                    >
                      {rev.featuredOnSite ? 'Displayed on Website' : 'Display on Website'}
                    </button>
                  )}

                  {rev.status !== 'Approved' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(rev, 'Approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#216142] bg-[#EFF7F2] border border-[#CBE3D4] rounded-lg hover:bg-[#DCF0E4] disabled:opacity-60"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {rev.status !== 'Rejected' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(rev, 'Rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg hover:bg-[#F7E0E2] disabled:opacity-60"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleStatusChange(rev, rev.status === 'Hidden' ? 'Approved' : 'Hidden')
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#5A473E] bg-[#FAF7F4] border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9] disabled:opacity-60"
                  >
                    {rev.status === 'Hidden' ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Unhide</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
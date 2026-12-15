import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Coins,
  Search,
  Star,
  Store,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Booking, Member, SkillLevel, SkillOffer } from '../types/skillswap';
import {
  ALLOWED_LEVELS,
  getOfferOpenSlots,
  SKILL_CATEGORIES,
} from '../logic/skillswapEngine';
import {
  formatCreditsLabel,
  formatRating,
  formatSessionDate,
  formatSessionTime,
} from '../logic/formatters';

type SortOption =
  | 'cost-asc'
  | 'cost-desc'
  | 'rating-desc'
  | 'rating-asc';

interface MarketplaceViewProps {
  offers: SkillOffer[];
  bookings: Booking[];
  activeMember: Member;
  now: Date;
  onSelectOfferToBook: (offer: SkillOffer) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  offers,
  bookings,
  activeMember,
  now,
  onSelectOfferToBook,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');
  const [expandedDescriptions, setExpandedDescriptions] = useState<Record<string, boolean>>({});

  const availableCategories = useMemo(() => {
    const set = new Set<string>(SKILL_CATEGORIES);
    for (const offer of offers) {
      set.add(offer.category);
    }
    return ['All', ...Array.from(set)];
  }, [offers]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = offers.filter((offer) => {
      const matchesSearch =
        q.length === 0 ||
        offer.title.toLowerCase().includes(q) ||
        offer.mentorName.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === 'All' || offer.category === selectedCategory;
      const matchesLevel =
        selectedLevel === 'All' || offer.level === (selectedLevel as SkillLevel);

      return matchesSearch && matchesCategory && matchesLevel;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'cost-asc':
          return a.creditCost - b.creditCost || b.averageRating - a.averageRating;
        case 'cost-desc':
          return b.creditCost - a.creditCost || b.averageRating - a.averageRating;
        case 'rating-desc':
          return b.averageRating - a.averageRating || b.ratingCount - a.ratingCount;
        case 'rating-asc':
          return a.averageRating - b.averageRating || a.ratingCount - b.ratingCount;
        default:
          return 0;
      }
    });
  }, [offers, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('rating-desc');
  };

  const toggleDescription = (offerId: string) => {
    setExpandedDescriptions((prev) => ({
      ...prev,
      [offerId]: !prev[offerId],
    }));
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All';

  return (
    <section aria-labelledby="marketplace-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] flex items-center justify-center shrink-0 shadow-2xs">
            <Store className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1
              id="marketplace-heading"
              className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]"
            >
              Skill Marketplace
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Peer-led 30 and 60 minute sessions open for booking over the next 7 days.
            </p>
          </div>
        </div>
        <div className="text-xs font-mono text-[#475569] bg-white border border-[#E2E8F0] px-3 py-1.5 rounded-xl shadow-2xs tabular-nums self-start sm:self-auto">
          Showing {filteredOffers.length} of {offers.length} skill offers
        </div>
      </div>

      {/* Compact Filter & Search Bar */}
      <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-3.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5 relative">
            <label htmlFor="marketplace-search" className="sr-only">
              Search by skill title or mentor name
            </label>
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skill title or mentor name..."
              className="w-full pl-10 pr-3 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="filter-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="filter-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-level" className="sr-only">
              Filter by level
            </label>
            <select
              id="filter-level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
            >
              <option value="All">All Levels</option>
              {ALLOWED_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <label htmlFor="sort-offers" className="sr-only">
              Sort offers
            </label>
            <div className="relative">
              <ArrowUpDown
                className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full pl-8 pr-3 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
              >
                <option value="rating-desc">Highest Rating</option>
                <option value="rating-asc">Lowest Rating</option>
                <option value="cost-asc">Lowest Credits</option>
                <option value="cost-desc">Highest Credits</option>
              </select>
            </div>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-2.5 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
            <span className="text-[#475569]">
              Active filters
              {selectedCategory !== 'All' ? ` · ${selectedCategory}` : ''}
              {selectedLevel !== 'All' ? ` · ${selectedLevel}` : ''}
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[#0F766E] hover:text-[#0D9488] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] rounded"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs px-6 py-14 text-center space-y-3">
          <p className="font-display text-base font-semibold text-[#0F172A]">
            No matching skill offers found
          </p>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            Try clearing your search query or adjusting the category and difficulty filters.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] rounded-xl shadow-sm shadow-teal-700/20 transition-all duration-150 whitespace-nowrap shrink-0"
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
          {filteredOffers.map((offer) => {
            const openSlots = getOfferOpenSlots(offer, bookings, now);
            const openCount = openSlots.length;
            const nextOpenSlot = openSlots[0] ?? null;
            const isFullyBooked = openCount === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const isBookDisabled = isFullyBooked || isOwnOffer;
            const isExpanded = Boolean(expandedDescriptions[offer.id]);
            const isLongDescription = offer.description.length > 125;

            return (
              <article
                key={offer.id}
                className="group flex flex-col justify-between rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#0D9488]/45 shadow-xs hover:shadow-md hover:-translate-y-0.5 p-5 transition-all duration-150 h-full"
              >
                <div className="space-y-3">
                  {/* Quiet metadata row */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0 truncate">
                      <span className="font-semibold text-[#0F766E] truncate">
                        {offer.category}
                      </span>
                      <span aria-hidden="true" className="text-[#CBD5E1]">
                        ·
                      </span>
                      <span
                        className={`font-medium shrink-0 ${
                          offer.level === 'Advanced'
                            ? 'text-[#4F46E5]'
                            : offer.level === 'Intermediate'
                              ? 'text-[#0F172A]'
                              : 'text-[#475569]'
                        }`}
                      >
                        {offer.level}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums shrink-0 text-[#64748B] whitespace-nowrap">
                      {offer.duration} min
                    </span>
                  </div>

                  {/* Skill Title */}
                  <h2 className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#0F766E] transition-colors leading-snug">
                    {offer.title}
                  </h2>

                  {/* Readable Description with expandable full-view support for longer copy */}
                  <div className="space-y-1">
                    <p
                      className={`text-sm text-[#475569] leading-relaxed ${
                        isLongDescription && !isExpanded ? 'line-clamp-3' : ''
                      }`}
                    >
                      {offer.description}
                    </p>
                    {isLongDescription && (
                      <button
                        type="button"
                        onClick={() => toggleDescription(offer.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#0D9488] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] rounded"
                      >
                        <span>{isExpanded ? 'Show less' : 'Read full description'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Mentor, Rating & Action Footer */}
                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between gap-3 text-xs pt-1">
                    <div className="text-[#475569] flex items-center gap-1.5 min-w-0">
                      <span className="truncate font-medium text-[#0F172A]">
                        {offer.mentorName}
                      </span>
                      {isOwnOffer && (
                        <span className="inline-flex items-center gap-1 text-[#0F766E] font-semibold shrink-0">
                          <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>You</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[#0F172A] font-mono tabular-nums shrink-0 bg-[#FFFBEB] border border-[#FDE68A]/70 px-2 py-0.5 rounded-lg">
                      <Star
                        className={`w-3.5 h-3.5 ${
                          offer.ratingCount > 0
                            ? 'text-[#D97706] fill-[#D97706]'
                            : 'text-[#9CA3AF]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-semibold">
                        {formatRating(offer.averageRating, offer.ratingCount)}
                      </span>
                      <span className="text-[#64748B]">({offer.ratingCount})</span>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-sm font-bold font-mono text-[#0F766E] tabular-nums">
                        <Coins className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                        <span>{formatCreditsLabel(offer.creditCost)}</span>
                      </div>
                      <div
                        className={`flex items-center gap-1.5 text-xs font-medium tabular-nums truncate ${
                          isFullyBooked ? 'text-[#DC2626]' : 'text-[#059669]'
                        }`}
                      >
                        {isFullyBooked ? (
                          <>
                            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Fully Booked · 0 open</span>
                          </>
                        ) : (
                          <>
                            <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {openCount} open {openCount === 1 ? 'slot' : 'slots'}
                              {nextOpenSlot
                                ? ` · ${formatSessionDate(nextOpenSlot.startTime)} ${formatSessionTime(
                                    nextOpenSlot.startTime
                                  )}`
                                : ''}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isBookDisabled}
                      onClick={() => onSelectOfferToBook(offer)}
                      title={
                        isFullyBooked
                          ? 'All upcoming slots are booked'
                          : isOwnOffer
                            ? 'You cannot book your own skill offer'
                            : 'Book an available slot'
                      }
                      className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                        isFullyBooked
                          ? 'bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0] cursor-not-allowed'
                          : isOwnOffer
                            ? 'bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0] cursor-not-allowed'
                            : 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white hover:from-[#0D625B] hover:to-[#0F766E] shadow-xs shadow-teal-700/20 hover:shadow-sm hover:shadow-teal-700/25 active:scale-[0.98]'
                      }`}
                    >
                      {isFullyBooked
                        ? 'Fully Booked'
                        : isOwnOffer
                          ? 'Your Offer'
                          : 'Book Session'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

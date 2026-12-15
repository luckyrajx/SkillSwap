import {
  Booking,
  Member,
  SkillOffer,
  SkillSwapState,
  WalletTransaction,
} from '../types/skillswap';
import { STARTING_CREDITS } from '../logic/skillswapEngine';

function offsetFromNow(now: Date, hoursDelta: number, roundMinutes = true): string {
  const target = new Date(now.getTime() + hoursDelta * 60 * 60 * 1000);
  if (roundMinutes) {
    target.setSeconds(0, 0);
  }
  return target.toISOString();
}

function futureDayAtHour(now: Date, daysAhead: number, hourLocal: number, minuteLocal = 0): string {
  const target = new Date(now);
  target.setDate(target.getDate() + daysAhead);
  target.setHours(hourLocal, minuteLocal, 0, 0);
  // Guarantee strictly in the future and within 7 days
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target.toISOString();
}

export function createInitialSeedState(now: Date = new Date()): SkillSwapState {
  const members: Member[] = [
    {
      id: 'mem-aarav',
      name: 'Aarav Mehta',
      department: 'Computer Science · Year 3',
      bio: 'Full-stack builder focused on TypeScript architecture, algorithms, and clean API design.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-priya',
      name: 'Priya Nair',
      department: 'Data Science & Design · Year 4',
      bio: 'Bridges Figma interface systems with applied PyTorch neural network workflows.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-rohan',
      name: 'Rohan Kapoor',
      department: 'Information Systems · Year 2',
      bio: 'Productivity workflows specialist helping peers structure notes, tasks, and exam prep.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-elena',
      name: 'Elena Vance',
      department: 'Communications & Arts · Year 3',
      bio: 'Debate captain, conversational Spanish tutor, and acoustic fingerpicking instructor.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-marcus',
      name: 'Marcus Chen',
      department: 'Applied Mathematics · Year 4',
      bio: 'Peer TA for Linear Algebra and Calculus II problem-solving clinics.',
      startingCredits: STARTING_CREDITS,
    },
  ];

  // Historical / demo slot timestamps anchored to real current browser time
  const yesterdaySlotIso = offsetFromNow(now, -26);
  const yesterdaySlot2Iso = offsetFromNow(now, -22);
  const pastThreeHoursIso = offsetFromNow(now, -3);
  const plusFiveHoursIso = offsetFromNow(now, 5);
  const plusOneHourIso = offsetFromNow(now, 1);

  const offers: SkillOffer[] = [
    {
      id: 'OFF-0001',
      title: 'TypeScript & React State Architecture',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      category: 'Web Development',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description:
        'Hands-on walkthrough of typed reducers, clean domain boundaries, and predictable state updates in React applications.',
      averageRating: 4.86,
      ratingCount: 7,
      ratingSum: 34,
      createdAt: offsetFromNow(now, -96),
      slots: [
        { id: 'SL-0101', startTime: futureDayAtHour(now, 1, 10, 0) },
        { id: 'SL-0102', startTime: futureDayAtHour(now, 2, 14, 0) },
        { id: 'SL-0103', startTime: futureDayAtHour(now, 4, 16, 0) },
        { id: 'SL-0104', startTime: futureDayAtHour(now, 6, 11, 0) },
      ],
    },
    {
      id: 'OFF-0002',
      title: 'Python Data Structures & Algorithms',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      description:
        'Master trees, hash maps, and sliding-window problem patterns with live whiteboard trace-throughs.',
      averageRating: 4.8,
      ratingCount: 5,
      ratingSum: 24,
      createdAt: offsetFromNow(now, -80),
      slots: [
        { id: 'SL-0200', startTime: yesterdaySlot2Iso }, // Completed demo booking BK-0002
        { id: 'SL-0201', startTime: futureDayAtHour(now, 1, 15, 0) },
        { id: 'SL-0202', startTime: futureDayAtHour(now, 3, 11, 0) },
        { id: 'SL-0203', startTime: futureDayAtHour(now, 5, 17, 0) },
      ],
    },
    {
      id: 'OFF-0003',
      title: 'Figma Design Systems & Prototyping',
      mentorId: 'mem-priya',
      mentorName: 'Priya Nair',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 2,
      description:
        'Build reusable component tokens, auto-layout grids, and interactive click-through prototypes in Figma.',
      averageRating: 4.5,
      ratingCount: 4,
      ratingSum: 18,
      createdAt: offsetFromNow(now, -72),
      slots: [
        { id: 'SL-0300', startTime: yesterdaySlotIso }, // Completed UNRATED demo booking BK-0001
        { id: 'SL-0301', startTime: futureDayAtHour(now, 2, 10, 0) },
        { id: 'SL-0302', startTime: futureDayAtHour(now, 3, 15, 0) },
        { id: 'SL-0303', startTime: futureDayAtHour(now, 6, 14, 0) },
      ],
    },
    {
      id: 'OFF-0004',
      title: 'Intro to Neural Networks with PyTorch',
      mentorId: 'mem-priya',
      mentorName: 'Priya Nair',
      category: 'AI & Machine Learning',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      description:
        'Implement custom Dataset loaders, autograd training loops, and validation diagnostics from scratch.',
      averageRating: 4.83,
      ratingCount: 6,
      ratingSum: 29,
      createdAt: offsetFromNow(now, -68),
      slots: [
        { id: 'SL-0400', startTime: pastThreeHoursIso }, // Past Booked session BK-0003 ready for mentor completion
        { id: 'SL-0401', startTime: futureDayAtHour(now, 1, 13, 0) },
        { id: 'SL-0402', startTime: futureDayAtHour(now, 4, 15, 0) },
        { id: 'SL-0403', startTime: futureDayAtHour(now, 5, 11, 0) },
      ],
    },
    {
      id: 'OFF-0005',
      title: 'Technical Presentation & Pitch Coaching',
      mentorId: 'mem-elena',
      mentorName: 'Elena Vance',
      category: 'Communication',
      level: 'Beginner',
      duration: 30,
      creditCost: 3,
      description:
        'Sharpen your hackathon demo script, slide pacing, and Q&A clarity with real-time feedback.',
      averageRating: 4.63,
      ratingCount: 8,
      ratingSum: 37,
      createdAt: offsetFromNow(now, -60),
      slots: [
        { id: 'SL-0500', startTime: plusFiveHoursIso }, // Occupied by Priya (BK-0004) - 5h from now
        { id: 'SL-0501', startTime: futureDayAtHour(now, 2, 16, 0) },
        { id: 'SL-0502', startTime: futureDayAtHour(now, 4, 10, 30) },
        { id: 'SL-0503', startTime: futureDayAtHour(now, 6, 15, 0) },
      ],
    },
    {
      id: 'OFF-0006',
      title: 'Linear Algebra & Eigenvalue Intuition',
      mentorId: 'mem-marcus',
      mentorName: 'Marcus Chen',
      category: 'Mathematics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description:
        'Geometric intuition for vector spaces, matrix decompositions, and eigenvalues with exam-style drills.',
      averageRating: 4.89,
      ratingCount: 9,
      ratingSum: 44,
      createdAt: offsetFromNow(now, -56),
      slots: [
        { id: 'SL-0600', startTime: plusOneHourIso }, // Occupied by Elena (BK-0005) - 1h from now
        { id: 'SL-0601', startTime: futureDayAtHour(now, 2, 11, 0) },
        { id: 'SL-0602', startTime: futureDayAtHour(now, 3, 14, 0) },
        { id: 'SL-0603', startTime: futureDayAtHour(now, 5, 16, 0) },
      ],
    },
    {
      id: 'OFF-0007',
      title: 'Calculus II Problem-Solving Clinic',
      mentorId: 'mem-marcus',
      mentorName: 'Marcus Chen',
      category: 'Mathematics',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description:
        'Focused practice on integration by parts, series convergence tests, and Taylor approximations.',
      averageRating: 4.4,
      ratingCount: 5,
      ratingSum: 22,
      createdAt: offsetFromNow(now, -50),
      // FULLY BOOKED OFFER: both future slots occupied by BK-0006 and BK-0007
      slots: [
        { id: 'SL-0701', startTime: futureDayAtHour(now, 3, 10, 0) },
        { id: 'SL-0702', startTime: futureDayAtHour(now, 4, 13, 30) },
      ],
    },
    {
      id: 'OFF-0008',
      title: 'Conversational Spanish for Beginners',
      mentorId: 'mem-elena',
      mentorName: 'Elena Vance',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description:
        'Everyday dialogue practice, pronunciation tips, and travel phrases in a relaxed 30-minute exchange.',
      averageRating: 4.33,
      ratingCount: 3,
      ratingSum: 13,
      createdAt: offsetFromNow(now, -48),
      slots: [
        { id: 'SL-0801', startTime: futureDayAtHour(now, 1, 17, 30) },
        { id: 'SL-0802', startTime: futureDayAtHour(now, 2, 12, 0) },
        { id: 'SL-0803', startTime: futureDayAtHour(now, 4, 17, 0) },
        { id: 'SL-0804', startTime: futureDayAtHour(now, 5, 10, 0) },
      ],
    },
    {
      id: 'OFF-0009',
      title: 'Acoustic Guitar Fingerpicking Basics',
      mentorId: 'mem-elena',
      mentorName: 'Elena Vance',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description:
        'Learn Travis picking patterns, clean chord transitions, and rhythm independence.',
      averageRating: 4.75,
      ratingCount: 4,
      ratingSum: 19,
      createdAt: offsetFromNow(now, -44),
      slots: [
        { id: 'SL-0901', startTime: futureDayAtHour(now, 1, 18, 30) },
        { id: 'SL-0902', startTime: futureDayAtHour(now, 3, 17, 0) },
        { id: 'SL-0903', startTime: futureDayAtHour(now, 6, 16, 30) },
      ],
    },
    {
      id: 'OFF-0010',
      title: 'Notion & Obsidian Study Workflows',
      mentorId: 'mem-rohan',
      mentorName: 'Rohan Kapoor',
      category: 'Productivity',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description:
        'Design a semester knowledge vault with spaced-repetition flashcards and weekly sprint templates.',
      averageRating: 4.17,
      ratingCount: 6,
      ratingSum: 25,
      createdAt: offsetFromNow(now, -40),
      slots: [
        { id: 'SL-1001', startTime: futureDayAtHour(now, 1, 11, 30) },
        { id: 'SL-1002', startTime: futureDayAtHour(now, 2, 15, 30) },
        { id: 'SL-1003', startTime: futureDayAtHour(now, 3, 16, 0) },
        { id: 'SL-1004', startTime: futureDayAtHour(now, 5, 13, 0) },
      ],
    },
    {
      id: 'OFF-0011',
      title: 'Full-Stack REST APIs & Auth Patterns',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      category: 'Web Development',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      description:
        'Deep dive into schema validation, idempotency keys, rate limiting, and clean error contracts.',
      averageRating: 5.0,
      ratingCount: 4,
      ratingSum: 20,
      createdAt: offsetFromNow(now, -36),
      slots: [
        { id: 'SL-1101', startTime: futureDayAtHour(now, 2, 18, 0) },
        { id: 'SL-1102', startTime: futureDayAtHour(now, 4, 18, 0) },
        { id: 'SL-1103', startTime: futureDayAtHour(now, 6, 13, 0) },
      ],
    },
    {
      id: 'OFF-0012',
      title: 'ML Model Evaluation & Hyperparameter Tuning',
      mentorId: 'mem-priya',
      mentorName: 'Priya Nair',
      category: 'AI & Machine Learning',
      level: 'Intermediate',
      duration: 60,
      creditCost: 5,
      description:
        'Cross-validation strategies, precision-recall trade-offs, and leakage-free scikit-learn pipelines.',
      averageRating: 4.67,
      ratingCount: 3,
      ratingSum: 14,
      createdAt: offsetFromNow(now, -32),
      slots: [
        { id: 'SL-1201', startTime: futureDayAtHour(now, 1, 16, 0) },
        { id: 'SL-1202', startTime: futureDayAtHour(now, 3, 13, 0) },
        { id: 'SL-1203', startTime: futureDayAtHour(now, 5, 15, 0) },
      ],
    },
  ];

  // Consistent seeded bookings & ledger entries:
  // Total starting credits = 5 * 10 = 50
  // Balances after seeded ledger:
  // - Aarav:  10 - 2 (BK-0001) + 2 (BK-0002) = 10 credits, 0 active Booked, 1 Completed unrated
  // - Priya:  10 + 2 (BK-0001) - 3 (BK-0004) - 2 (BK-0006) = 7 credits, 2 active Booked, 1 past Booked to complete!
  // - Rohan:  10 - 2 (BK-0002) - 4 (BK-0003) = 4 credits (ideal for testing 5-credit insufficient funds!)
  // - Elena:  10 - 3 (BK-0005) - 2 (BK-0007) = 5 credits
  // - Marcus: 10 credits
  // Active Booked escrow = 4 (BK-0003) + 3 (BK-0004) + 3 (BK-0005) + 2 (BK-0006) + 2 (BK-0007) = 14
  // Total = (10 + 7 + 4 + 5 + 10) + 14 + 0 = 50!

  const bookings: Booking[] = [
    {
      id: 'BK-0001',
      offerId: 'OFF-0003',
      slotId: 'SL-0300',
      skillTitle: 'Figma Design Systems & Prototyping',
      category: 'Design',
      mentorId: 'mem-priya',
      mentorName: 'Priya Nair',
      learnerId: 'mem-aarav',
      learnerName: 'Aarav Mehta',
      startTime: yesterdaySlotIso,
      duration: 60,
      credits: 2,
      status: 'Completed',
      createdAt: offsetFromNow(now, -48),
      completedAt: offsetFromNow(now, -25),
      cancelledAt: null,
      refundAmount: null,
      rating: null, // Unrated Completed session so Aarav can demonstrate rating submission!
      ratedAt: null,
    },
    {
      id: 'BK-0002',
      offerId: 'OFF-0002',
      slotId: 'SL-0200',
      skillTitle: 'Python Data Structures & Algorithms',
      category: 'Programming',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      learnerId: 'mem-rohan',
      learnerName: 'Rohan Kapoor',
      startTime: yesterdaySlot2Iso,
      duration: 60,
      credits: 2,
      status: 'Completed',
      createdAt: offsetFromNow(now, -46),
      completedAt: offsetFromNow(now, -21),
      cancelledAt: null,
      refundAmount: null,
      rating: 5,
      ratedAt: offsetFromNow(now, -20),
    },
    {
      id: 'BK-0003',
      offerId: 'OFF-0004',
      slotId: 'SL-0400',
      skillTitle: 'Intro to Neural Networks with PyTorch',
      category: 'AI & Machine Learning',
      mentorId: 'mem-priya',
      mentorName: 'Priya Nair',
      learnerId: 'mem-rohan',
      learnerName: 'Rohan Kapoor',
      startTime: pastThreeHoursIso, // Past start time -> Priya can immediately mark Completed!
      duration: 60,
      credits: 4,
      status: 'Booked',
      createdAt: offsetFromNow(now, -30),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0004',
      offerId: 'OFF-0005',
      slotId: 'SL-0500',
      skillTitle: 'Technical Presentation & Pitch Coaching',
      category: 'Communication',
      mentorId: 'mem-elena',
      mentorName: 'Elena Vance',
      learnerId: 'mem-priya',
      learnerName: 'Priya Nair',
      startTime: plusFiveHoursIso, // 5h from now -> Priya can test 100% full refund
      duration: 30,
      credits: 3,
      status: 'Booked',
      createdAt: offsetFromNow(now, -18),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0005',
      offerId: 'OFF-0006',
      slotId: 'SL-0600',
      skillTitle: 'Linear Algebra & Eigenvalue Intuition',
      category: 'Mathematics',
      mentorId: 'mem-marcus',
      mentorName: 'Marcus Chen',
      learnerId: 'mem-elena',
      learnerName: 'Elena Vance',
      startTime: plusOneHourIso, // 1h from now -> Elena can test 50% rounded-down refund (1 credit)
      duration: 60,
      credits: 3,
      status: 'Booked',
      createdAt: offsetFromNow(now, -12),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0006',
      offerId: 'OFF-0007',
      slotId: 'SL-0701',
      skillTitle: 'Calculus II Problem-Solving Clinic',
      category: 'Mathematics',
      mentorId: 'mem-marcus',
      mentorName: 'Marcus Chen',
      learnerId: 'mem-priya',
      learnerName: 'Priya Nair',
      startTime: offers[6].slots[0].startTime,
      duration: 30,
      credits: 2,
      status: 'Booked',
      createdAt: offsetFromNow(now, -10),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-0007',
      offerId: 'OFF-0007',
      slotId: 'SL-0702',
      skillTitle: 'Calculus II Problem-Solving Clinic',
      category: 'Mathematics',
      mentorId: 'mem-marcus',
      mentorName: 'Marcus Chen',
      learnerId: 'mem-elena',
      learnerName: 'Elena Vance',
      startTime: offers[6].slots[1].startTime,
      duration: 30,
      credits: 2,
      status: 'Booked',
      createdAt: offsetFromNow(now, -8),
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
  ];

  // Reverse chronological ledger entries (newest first)
  const ledger: WalletTransaction[] = [
    {
      id: 'TX-0009',
      memberId: 'mem-elena',
      type: 'Booking',
      timestamp: offsetFromNow(now, -8),
      amount: -2,
      skillTitle: 'Calculus II Problem-Solving Clinic',
      bookingId: 'BK-0007',
      description: 'Booked 30-min session with Marcus Chen (held in escrow)',
    },
    {
      id: 'TX-0008',
      memberId: 'mem-priya',
      type: 'Booking',
      timestamp: offsetFromNow(now, -10),
      amount: -2,
      skillTitle: 'Calculus II Problem-Solving Clinic',
      bookingId: 'BK-0006',
      description: 'Booked 30-min session with Marcus Chen (held in escrow)',
    },
    {
      id: 'TX-0007',
      memberId: 'mem-elena',
      type: 'Booking',
      timestamp: offsetFromNow(now, -12),
      amount: -3,
      skillTitle: 'Linear Algebra & Eigenvalue Intuition',
      bookingId: 'BK-0005',
      description: 'Booked 60-min session with Marcus Chen (held in escrow)',
    },
    {
      id: 'TX-0006',
      memberId: 'mem-priya',
      type: 'Booking',
      timestamp: offsetFromNow(now, -18),
      amount: -3,
      skillTitle: 'Technical Presentation & Pitch Coaching',
      bookingId: 'BK-0004',
      description: 'Booked 30-min session with Elena Vance (held in escrow)',
    },
    {
      id: 'TX-0005',
      memberId: 'mem-aarav',
      type: 'Earning',
      timestamp: offsetFromNow(now, -21),
      amount: 2,
      skillTitle: 'Python Data Structures & Algorithms',
      bookingId: 'BK-0002',
      description: 'Completed session with Rohan Kapoor (released from escrow)',
    },
    {
      id: 'TX-0004',
      memberId: 'mem-priya',
      type: 'Earning',
      timestamp: offsetFromNow(now, -25),
      amount: 2,
      skillTitle: 'Figma Design Systems & Prototyping',
      bookingId: 'BK-0001',
      description: 'Completed session with Aarav Mehta (released from escrow)',
    },
    {
      id: 'TX-0003',
      memberId: 'mem-rohan',
      type: 'Booking',
      timestamp: offsetFromNow(now, -30),
      amount: -4,
      skillTitle: 'Intro to Neural Networks with PyTorch',
      bookingId: 'BK-0003',
      description: 'Booked 60-min session with Priya Nair (held in escrow)',
    },
    {
      id: 'TX-0002',
      memberId: 'mem-rohan',
      type: 'Booking',
      timestamp: offsetFromNow(now, -46),
      amount: -2,
      skillTitle: 'Python Data Structures & Algorithms',
      bookingId: 'BK-0002',
      description: 'Booked 60-min session with Aarav Mehta (held in escrow)',
    },
    {
      id: 'TX-0001',
      memberId: 'mem-aarav',
      type: 'Booking',
      timestamp: offsetFromNow(now, -48),
      amount: -2,
      skillTitle: 'Figma Design Systems & Prototyping',
      bookingId: 'BK-0001',
      description: 'Booked 60-min session with Priya Nair (held in escrow)',
    },
  ];

  return {
    version: 1,
    activeMemberId: 'mem-aarav',
    members,
    offers,
    bookings,
    ledger,
    escrowBalance: 14,
    platformReserveBalance: 0,
    nextSequence: 100,
  };
}

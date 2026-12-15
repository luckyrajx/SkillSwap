import assert from 'node:assert/strict';
import { createInitialSeedState } from '../src/data/seedData';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createSkillOffer,
  getMemberBalance,
  getOfferOpenSlots,
  rateBooking,
  reconcileLedger,
} from '../src/logic/skillswapEngine';
import {
  loadOrInitializeState,
  resetDemoState,
  saveState,
  STUDENT_ROLL_NUMBER,
} from '../src/logic/storage';

const now = new Date();

function hoursFromNow(h: number): string {
  return new Date(now.getTime() + h * 3600_000).toISOString();
}

function runAllTests() {
  assert.equal(STUDENT_ROLL_NUMBER, '2601030083', 'Roll number constant must match 2601030083');

  const seed = createInitialSeedState(now);

  // Initial seed sanity & reconciliation
  const initRec = reconcileLedger(seed);
  assert.equal(initRec.isReconciled, true, 'Initial seed state must reconcile');
  assert.equal(seed.members.length, 5);
  assert.equal(seed.offers.length, 12);

  // TEST 1: Book a 3-credit session with 10 credits -> balance becomes 7 and booking tx recorded
  const t1Offer = seed.offers.find((o) => o.id === 'OFF-0006')!; // 3 credits, Marcus
  const t1Slot = getOfferOpenSlots(t1Offer, seed.bookings, now)[0];
  const t1 = bookSession(seed, 'mem-aarav', t1Offer.id, t1Slot.id, now);
  assert.equal(t1.ok, true, 'TEST 1 should succeed');
  if (t1.ok) {
    assert.equal(t1.updatedBalance, 7, 'TEST 1 balance should be 7');
    const tx = t1.state.ledger.find((l) => l.bookingId === t1.booking.id && l.type === 'Booking');
    assert.ok(tx && tx.amount === -3, 'TEST 1 booking transaction recorded with -3');
    assert.equal(reconcileLedger(t1.state).isReconciled, true);
  }

  // TEST 2: Try booking a 5-credit session with 4 credits -> rejected due to insufficient credits
  assert.equal(getMemberBalance(seed, 'mem-rohan'), 4, 'Rohan starts demo with 4 credits');
  const t2Offer = seed.offers.find((o) => o.id === 'OFF-0011')!; // 5 credits
  const t2Slot = getOfferOpenSlots(t2Offer, seed.bookings, now)[0];
  const t2 = bookSession(seed, 'mem-rohan', t2Offer.id, t2Slot.id, now);
  assert.equal(t2.ok, false, 'TEST 2 should be rejected');
  if (!t2.ok) {
    assert.match(t2.error, /Insufficient credits/i);
  }

  // TEST 3: Try booking your own offer -> rejected with clear message
  const t3Offer = seed.offers.find((o) => o.id === 'OFF-0001')!; // Aarav's own offer
  const t3Slot = getOfferOpenSlots(t3Offer, seed.bookings, now)[0];
  const t3 = bookSession(seed, 'mem-aarav', t3Offer.id, t3Slot.id, now);
  assert.equal(t3.ok, false, 'TEST 3 should be rejected');
  if (!t3.ok) {
    assert.match(t3.error, /cannot book your own/i);
  }

  // TEST 4: Try booking an occupied slot -> rejected
  const t4 = bookSession(seed, 'mem-aarav', 'OFF-0005', 'SL-0500', now);
  assert.equal(t4.ok, false, 'TEST 4 should be rejected');
  if (!t4.ok) {
    assert.match(t4.error, /occupied/i);
  }

  // TEST 5: Create three active bookings and attempt a fourth -> rejected
  let s5 = seed;
  const cheapOfferA = s5.offers.find((o) => o.id === 'OFF-0008')!; // Elena, 1 credit
  const cheapOfferB = s5.offers.find((o) => o.id === 'OFF-0010')!; // Rohan, 1 credit
  const b5_1 = bookSession(s5, 'mem-aarav', cheapOfferA.id, cheapOfferA.slots[0].id, now);
  assert.equal(b5_1.ok, true);
  if (b5_1.ok) s5 = b5_1.state;
  const b5_2 = bookSession(s5, 'mem-aarav', cheapOfferA.id, cheapOfferA.slots[1].id, now);
  assert.equal(b5_2.ok, true);
  if (b5_2.ok) s5 = b5_2.state;
  const b5_3 = bookSession(s5, 'mem-aarav', cheapOfferA.id, cheapOfferA.slots[2].id, now);
  assert.equal(b5_3.ok, true);
  if (b5_3.ok) s5 = b5_3.state;

  const b5_4 = bookSession(s5, 'mem-aarav', cheapOfferB.id, cheapOfferB.slots[0].id, now);
  assert.equal(b5_4.ok, false, 'TEST 5 fourth booking should be rejected');
  if (!b5_4.ok) {
    assert.match(b5_4.error, /limit reached/i);
  }

  // TEST 6: Attempt to book two overlapping sessions -> second booking rejected (using duration!)
  let s6 = seed;
  const co1 = createSkillOffer(
    s6,
    'mem-marcus',
    {
      title: 'Overlap Test A',
      description: 'First session covering core algorithms.',
      category: 'Mathematics',
      level: 'Beginner',
      duration: 60,
      creditCost: 1,
      slotStartTimes: [hoursFromNow(10)],
    },
    now
  );
  assert.equal(co1.ok, true);
  if (co1.ok) s6 = co1.state;

  const co2 = createSkillOffer(
    s6,
    'mem-elena',
    {
      title: 'Overlap Test B',
      description: 'Overlapping short session.',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      slotStartTimes: [hoursFromNow(10.5)],
    },
    now
  );
  assert.equal(co2.ok, true);
  if (co2.ok) s6 = co2.state;

  if (co1.ok && co2.ok) {
    const firstBk = bookSession(s6, 'mem-aarav', co1.offer.id, co1.offer.slots[0].id, now);
    assert.equal(firstBk.ok, true);
    if (firstBk.ok) {
      const secondBk = bookSession(
        firstBk.state,
        'mem-aarav',
        co2.offer.id,
        co2.offer.slots[0].id,
        now
      );
      assert.equal(secondBk.ok, false, 'TEST 6 overlapping session must be rejected');
      if (!secondBk.ok) {
        assert.match(secondBk.error, /overlap/i);
      }
    }
  }

  // TEST 7: Cancel a 3-credit booking 5 hours before its start -> refund 3 and release slot
  const priyaBalanceBefore = getMemberBalance(seed, 'mem-priya');
  const t7 = cancelBooking(seed, 'mem-priya', 'BK-0004', now);
  assert.equal(t7.ok, true, 'TEST 7 should succeed');
  if (t7.ok) {
    assert.equal(t7.refundAmount, 3, 'TEST 7 refund should be 3');
    assert.equal(t7.updatedBalance, priyaBalanceBefore + 3);
    const offer5 = t7.state.offers.find((o) => o.id === 'OFF-0005')!;
    const openIds = getOfferOpenSlots(offer5, t7.state.bookings, now).map((s) => s.id);
    assert.equal(openIds.includes('SL-0500'), true, 'TEST 7 slot should be released');
    assert.equal(reconcileLedger(t7.state).isReconciled, true);
  }

  // TEST 8: Cancel a 3-credit booking 1 hour before its start -> refund 1
  const t8 = cancelBooking(seed, 'mem-elena', 'BK-0005', now);
  assert.equal(t8.ok, true, 'TEST 8 should succeed');
  if (t8.ok) {
    assert.equal(t8.refundAmount, 1, 'TEST 8 refund should be 1 (floor(3 * 0.5))');
    assert.equal(t8.retainedAmount, 2);
    assert.equal(reconcileLedger(t8.state).isReconciled, true);
  }

  // TEST 9: Cancel a booking exactly 2 hours before its start -> full refund
  let s9 = seed;
  const co9 = createSkillOffer(
    s9,
    'mem-marcus',
    {
      title: 'Exact 2h Refund Test',
      description: 'Testing exact 2-hour cancellation threshold.',
      category: 'Mathematics',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [hoursFromNow(2)],
    },
    now
  );
  assert.equal(co9.ok, true);
  if (co9.ok) {
    s9 = co9.state;
    const bk9 = bookSession(s9, 'mem-aarav', co9.offer.id, co9.offer.slots[0].id, now);
    assert.equal(bk9.ok, true);
    if (bk9.ok) {
      const cancelExact2h = cancelBooking(bk9.state, 'mem-aarav', bk9.booking.id, now);
      assert.equal(cancelExact2h.ok, true, 'TEST 9 should succeed');
      if (cancelExact2h.ok) {
        assert.equal(cancelExact2h.refundAmount, 3, 'TEST 9 exact 2h must give 100% refund');
        assert.equal(reconcileLedger(cancelExact2h.state).isReconciled, true);
      }
    }
  }

  // TEST 10: Try cancelling a Completed session -> rejected
  const t10 = cancelBooking(seed, 'mem-aarav', 'BK-0001', now);
  assert.equal(t10.ok, false, 'TEST 10 should be rejected');
  if (!t10.ok) {
    assert.match(t10.error, /Completed sessions cannot be cancelled/i);
  }

  // TEST 11: Try completing a session before its start -> rejected
  const t11 = completeBooking(seed, 'mem-marcus', 'BK-0005', now);
  assert.equal(t11.ok, false, 'TEST 11 should be rejected');
  if (!t11.ok) {
    assert.match(t11.error, /before their scheduled start time/i);
  }

  // TEST 12: Complete a valid Booked session after its start -> mentor receives credits & Earning tx, duplicate rejected
  const priyaBalPreComplete = getMemberBalance(seed, 'mem-priya');
  const t12 = completeBooking(seed, 'mem-priya', 'BK-0003', now);
  assert.equal(t12.ok, true, 'TEST 12 should succeed');
  if (t12.ok) {
    assert.equal(t12.earnedCredits, 4);
    assert.equal(t12.updatedBalance, priyaBalPreComplete + 4);
    const earnTx = t12.state.ledger.find(
      (l) => l.bookingId === 'BK-0003' && l.type === 'Earning'
    );
    assert.ok(earnTx && earnTx.amount === 4, 'TEST 12 earning tx recorded');
    assert.equal(reconcileLedger(t12.state).isReconciled, true);

    const dupComplete = completeBooking(t12.state, 'mem-priya', 'BK-0003', now);
    assert.equal(dupComplete.ok, false, 'Duplicate completion must be rejected');
  }

  // TEST 13: Try completing a Cancelled session -> rejected
  if (t8.ok) {
    const t13 = completeBooking(t8.state, 'mem-marcus', 'BK-0005', now);
    assert.equal(t13.ok, false, 'TEST 13 should be rejected');
    if (!t13.ok) {
      assert.match(t13.error, /Cancelled sessions cannot be marked as completed/i);
    }
  }

  // TEST 14: Rate a Completed session -> offer average rating updates
  const t14 = rateBooking(seed, 'mem-aarav', 'BK-0001', 5, now);
  assert.equal(t14.ok, true, 'TEST 14 should succeed');
  if (t14.ok) {
    assert.equal(t14.offerRatingCount, 5);
    assert.equal(t14.offerAverageRating, 4.6);

    // TEST 15: Attempt to rate the same session twice -> second rating rejected
    const t15 = rateBooking(t14.state, 'mem-aarav', 'BK-0001', 4, now);
    assert.equal(t15.ok, false, 'TEST 15 should be rejected');
    if (!t15.ok) {
      assert.match(t15.error, /already submitted a rating/i);
    }
  }

  // TEST 16a: Create an offer without a time slot -> rejected
  const t16a = createSkillOffer(
    seed,
    'mem-aarav',
    {
      title: 'No Slot Offer',
      description: 'Valid description.',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slotStartTimes: [],
    },
    now
  );
  assert.equal(t16a.ok, false, 'TEST 16a should be rejected');

  // TEST 16b: Create an offer without description -> rejected
  const t16b = createSkillOffer(
    seed,
    'mem-aarav',
    {
      title: 'No Description Offer',
      description: '   ',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slotStartTimes: [hoursFromNow(24)],
    },
    now
  );
  assert.equal(t16b.ok, false, 'TEST 16b empty description should be rejected');
  if (!t16b.ok) {
    assert.match(t16b.error, /description is required/i);
  }

  // TEST 16c: Create an offer with overlapping slots or >7d slot or empty title -> rejected
  const t16cOverlap = createSkillOffer(
    seed,
    'mem-aarav',
    {
      title: 'Overlapping Slots Offer',
      description: 'Testing overlapping slots rejection.',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      slotStartTimes: [hoursFromNow(24), hoursFromNow(24.5)],
    },
    now
  );
  assert.equal(t16cOverlap.ok, false, 'Overlapping slots on same offer should be rejected');

  const t16dBeyond7d = createSkillOffer(
    seed,
    'mem-aarav',
    {
      title: 'Too Far Offer',
      description: 'Testing 7-day window enforcement.',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slotStartTimes: [hoursFromNow(24 * 8)],
    },
    now
  );
  assert.equal(t16dBeyond7d.ok, false, 'Slot beyond 7 days should be rejected');

  const t16ePastSlot = bookSession(seed, 'mem-aarav', 'OFF-0003', 'SL-0300', now);
  assert.equal(t16ePastSlot.ok, false, 'Booking past slot should be rejected');

  // TEST 17: Rating a non-completed (Booked) session -> rejected
  const t17 = rateBooking(seed, 'mem-priya', 'BK-0004', 5, now);
  assert.equal(t17.ok, false, 'Rating a Booked session should be rejected');

  // TEST 19: Fully Booked offer (OFF-0007) has 0 open slots & booking any of its slots is rejected
  const fullyBookedOffer = seed.offers.find((o) => o.id === 'OFF-0007')!;
  assert.equal(getOfferOpenSlots(fullyBookedOffer, seed.bookings, now).length, 0);
  const t19 = bookSession(seed, 'mem-aarav', fullyBookedOffer.id, fullyBookedOffer.slots[0].id, now);
  assert.equal(t19.ok, false, 'TEST 19 booking fully booked offer slot rejected');

  // TEST 20: Final ledger reconciliation check
  assert.equal(reconcileLedger(seed).isReconciled, true);

  // TEST 21: LocalStorage persistence across page refresh, malformed fallback, member switching, and Reset Demo Data
  const store = new Map<string, string>();
  (globalThis as unknown as { window: { localStorage: Storage } }).window = {
    localStorage: {
      get length() {
        return store.size;
      },
      clear() {
        store.clear();
      },
      getItem(key: string) {
        return store.has(key) ? store.get(key)! : null;
      },
      key(index: number) {
        return Array.from(store.keys())[index] ?? null;
      },
      removeItem(key: string) {
        store.delete(key);
      },
      setItem(key: string, value: string) {
        store.set(key, value);
      },
    },
  };

  const initialized = loadOrInitializeState();
  assert.equal(initialized.members.length, 5);
  assert.equal(initialized.offers.length, 12);

  // Switch active member and perform a booking, save, and reload
  assert.equal(t1.ok, true);
  if (t1.ok) {
    const switchedState = { ...t1.state, activeMemberId: 'mem-priya' };
    saveState(switchedState);
    const reloaded = loadOrInitializeState();
    assert.equal(reloaded.activeMemberId, 'mem-priya', 'Active member should survive refresh');
    assert.equal(getMemberBalance(reloaded, 'mem-aarav'), 7, 'Updated balance should survive refresh');
    assert.equal(reloaded.bookings.length, seed.bookings.length + 1, 'Bookings should survive refresh');
  }

  // Malformed localStorage data recovery
  store.set('skillswap_app_state_v1', '{broken-json');
  const recovered = loadOrInitializeState();
  assert.equal(recovered.members.length, 5);
  assert.equal(reconcileLedger(recovered).isReconciled, true);

  // Reset Demo Data restores clean seed
  const reset = resetDemoState();
  assert.equal(reset.activeMemberId, 'mem-aarav');
  assert.equal(getMemberBalance(reset, 'mem-aarav'), 10);
  assert.equal(reconcileLedger(reset).isReconciled, true);

  console.log('ALL SKILLSWAP ENGINE & PERSISTENCE ACCEPTANCE TESTS PASSED SUCCESSFULLY!');
}

runAllTests();

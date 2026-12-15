import { createInitialSeedState } from '../data/seedData';
import { SkillSwapState } from '../types/skillswap';

const STATE_STORAGE_KEY = 'skillswap_app_state_v1';
export const STUDENT_ROLL_NUMBER = '2601030083';

function isValidState(candidate: unknown): candidate is SkillSwapState {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.version === 'number' &&
    typeof obj.activeMemberId === 'string' &&
    Array.isArray(obj.members) &&
    obj.members.length > 0 &&
    Array.isArray(obj.offers) &&
    Array.isArray(obj.bookings) &&
    Array.isArray(obj.ledger) &&
    typeof obj.escrowBalance === 'number' &&
    typeof obj.platformReserveBalance === 'number' &&
    typeof obj.nextSequence === 'number'
  );
}

export function loadOrInitializeState(): SkillSwapState {
  try {
    const raw = window.localStorage.getItem(STATE_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidState(parsed)) {
        const activeExists = parsed.members.some((m) => m.id === parsed.activeMemberId);
        return activeExists
          ? parsed
          : { ...parsed, activeMemberId: parsed.members[0].id };
      }
    }
  } catch {
    // Malformed localStorage data is safely replaced with clean seed state
  }

  const fresh = createInitialSeedState(new Date());
  saveState(fresh);
  return fresh;
}

export function saveState(state: SkillSwapState): void {
  try {
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function resetDemoState(): SkillSwapState {
  const fresh = createInitialSeedState(new Date());
  saveState(fresh);
  return fresh;
}

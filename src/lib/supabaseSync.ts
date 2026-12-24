import type { AppState, Action } from '../state/store';
import type {
  Challenge,
  ChallengeCompletion,
  Child,
  ChildEgg,
  ChildUnlock,
  DigitalItem,
  EggDef,
  Reward,
  RewardRedemption,
  ScoringConfig,
  StreakInfo,
} from '../types';
import { supabase } from './supabaseClient';
import { computeReward, defaultScoringConfig } from './scoring';
import { makeId, todayISO } from './id';

function must() {
  if (!supabase) throw new Error('Supabase is not configured');
  return supabase;
}

// ---- row -> app-model mapping ------------------------------------------

function mapChild(row: any): Child {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    avatarTheme: row.avatar_theme,
    accentColor: row.accent_color,
    readingLevel: row.reading_level,
    stars: row.stars,
    xp: row.xp,
    equippedFamily: row.equipped_family ?? null,
    quizLevels: row.quiz_levels ?? {},
  };
}

function mapDigitalItem(row: any): DigitalItem {
  return {
    id: row.id,
    key: row.key,
    name: row.name,
    nameHe: row.name_he,
    emoji: row.emoji,
    familyId: row.family_id,
    stageOrder: row.stage_order,
    xpRequirement: row.xp_requirement,
    minAge: row.min_age,
    maxAge: row.max_age,
    unlockType: row.unlock_type,
    active: row.active,
  };
}

function mapEggDef(row: any): EggDef {
  return {
    id: row.id,
    key: row.key,
    name: row.name,
    nameHe: row.name_he,
    emoji: row.emoji,
    familyId: row.family_id,
    requiredXp: row.required_xp,
    minAge: row.min_age,
    maxAge: row.max_age,
    active: row.active,
  };
}

function mapChildUnlock(row: any): ChildUnlock {
  return { id: row.id, childId: row.child_id, itemId: row.item_id, unlockedAt: row.unlocked_at };
}

function mapChildEgg(row: any): ChildEgg {
  return {
    id: row.id,
    childId: row.child_id,
    eggId: row.egg_id,
    selectedAt: row.selected_at,
    startingXp: row.starting_xp,
    requiredXp: row.required_xp,
    status: row.status,
    hatchedAt: row.hatched_at ?? undefined,
  };
}

function mapChallenge(row: any): Challenge {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    category: row.category,
    kind: row.kind,
    difficulty: row.difficulty,
    requiresApproval: row.requires_approval,
    recurrence: row.recurrence,
    assignedTo: row.assigned_to ?? [],
    createdBy: row.created_by,
    quiz: row.quiz ?? undefined,
    memorySymbols: row.memory_symbols ?? undefined,
    drawPrompts: row.draw_prompts ?? undefined,
    comparisonIcons: row.comparison_icons ?? undefined,
    missingIcons: row.missing_icons ?? undefined,
    dueDate: row.due_date ?? undefined,
    weekday: row.weekday ?? undefined,
    active: row.active,
    createdAt: row.created_at,
  };
}

function mapCompletion(row: any): ChallengeCompletion {
  return {
    id: row.id,
    challengeId: row.challenge_id,
    childId: row.child_id,
    date: row.date,
    status: row.status,
    starsEarned: row.stars_earned,
    xpEarned: row.xp_earned,
    score: row.score ?? undefined,
    note: row.note ?? undefined,
    completedAt: row.completed_at ?? undefined,
    resolvedAt: row.resolved_at ?? undefined,
  };
}

function mapReward(row: any): Reward {
  return { id: row.id, name: row.name, cost: row.cost, active: row.active, assignedTo: row.assigned_to ?? [] };
}

function mapRedemption(row: any): RewardRedemption {
  return {
    id: row.id,
    childId: row.child_id,
    rewardId: row.reward_id,
    rewardName: row.reward_name,
    cost: row.cost,
    status: row.status,
    createdAt: row.created_at,
    resolvedAt: row.resolved_at ?? undefined,
  };
}

function mapStreak(row: any): StreakInfo {
  return {
    childId: row.child_id,
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    lastCompletedDate: row.last_completed_date,
    freezeTokensAvailable: row.freeze_tokens_available,
    freezeTokensUsed: row.freeze_tokens_used,
  };
}

function mapScoringConfig(row: any): ScoringConfig {
  return {
    table: row.reward_table,
    helpingOthersBonusPct: row.helping_others_bonus_pct,
    minChallengesForStreak: row.min_challenges_for_streak,
    monthlyFreezeTokens: row.monthly_freeze_tokens,
    eggUnlockThreshold: row.egg_unlock_threshold ?? 2000,
  };
}

// ---- initial load --------------------------------------------------------

// Supabase returns at most 1,000 rows per request. History grows past that,
// and a missing page would make finished tasks look undone.
async function fetchAll(table: string, orderBy: string): Promise<{ data: any[]; error: unknown }> {
  const db = must();
  const size = 1000;
  const data: any[] = [];
  for (let from = 0; ; from += size) {
    const res = await db.from(table).select('*').order(orderBy).order('id').range(from, from + size - 1);
    if (res.error) return { data, error: res.error };
    data.push(...(res.data ?? []));
    if ((res.data ?? []).length < size) return { data, error: null };
  }
}

export async function fetchAppState(): Promise<AppState | null> {
  const db = must();
  const [
    children,
    challenges,
    completions,
    starTx,
    xpTx,
    rewards,
    redemptions,
    streaks,
    scoringConfig,
    appSettings,
    digitalItems,
    eggDefsRes,
    childUnlocks,
    childEggs,
  ] = await Promise.all([
    db.from('children').select('*').order('created_at'),
    db.from('challenges').select('*').order('created_at'),
    fetchAll('challenge_completions', 'date'),
    fetchAll('star_transactions', 'created_at'),
    fetchAll('xp_transactions', 'created_at'),
    db.from('rewards').select('*'),
    db.from('reward_redemptions').select('*').order('created_at'),
    db.from('streaks').select('*'),
    db.from('scoring_config').select('*').eq('id', 1).maybeSingle(),
    db.from('app_settings').select('*').eq('id', 1).maybeSingle(),
    db.from('digital_items').select('*'),
    db.from('egg_defs').select('*'),
    db.from('child_unlocks').select('*'),
    db.from('child_eggs').select('*'),
  ]);

  for (const res of [
    children,
    challenges,
    completions,
    starTx,
    xpTx,
    rewards,
    redemptions,
    streaks,
    scoringConfig,
    appSettings,
    digitalItems,
    eggDefsRes,
    childUnlocks,
    childEggs,
  ]) {
    if (res.error) throw res.error;
  }

  const streakMap: Record<string, StreakInfo> = {};
  for (const row of streaks.data ?? []) streakMap[row.child_id] = mapStreak(row);

  return {
    children: (children.data ?? []).map(mapChild),
    challenges: (challenges.data ?? []).map(mapChallenge),
    completions: (completions.data ?? []).map(mapCompletion),
    starTx: (starTx.data ?? []).map((r: any) => ({ id: r.id, childId: r.child_id, amount: r.amount, source: r.source, referenceId: r.reference_id, createdAt: r.created_at })),
    xpTx: (xpTx.data ?? []).map((r: any) => ({ id: r.id, childId: r.child_id, amount: r.amount, source: r.source, referenceId: r.reference_id, createdAt: r.created_at })),
    rewards: (rewards.data ?? []).map(mapReward),
    redemptions: (redemptions.data ?? []).map(mapRedemption),
    streaks: streakMap,
    scoringConfig: scoringConfig.data ? mapScoringConfig(scoringConfig.data) : defaultScoringConfig,
    parentPin: appSettings.data?.parent_pin ?? '1234',
    language: appSettings.data?.language ?? 'en',
    characterItems: (digitalItems.data ?? []).map(mapDigitalItem),
    eggDefs: (eggDefsRes.data ?? []).map(mapEggDef),
    childUnlocks: (childUnlocks.data ?? []).map(mapChildUnlock),
    childEggs: (childEggs.data ?? []).map(mapChildEgg),
  };
}

// ---- write-through sync ---------------------------------------------------
// Each dispatched action is mirrored to Supabase using the *pre-action*
// state snapshot (prevState) for any lookups (challenge/reward definitions,
// current balances) it needs — mirroring exactly what the local reducer in
// state/store.tsx already computed, so local state and the DB never diverge.

// Mirrors the balance change the reducer actually applied (already clamped at
// zero) as an atomic server-side increment, so two writers (kid tablet +
// parent phone, or two quick actions) can't overwrite each other with stale
// absolute totals.
async function syncBalanceDelta(childId: string, source: string, referenceId: string, prevState: AppState, nextState: AppState) {
  const db = must();
  const before = prevState.children.find((c) => c.id === childId);
  const after = nextState.children.find((c) => c.id === childId);
  if (!before || !after) return;
  const stars = after.stars - before.stars;
  const xp = after.xp - before.xp;
  if (stars === 0 && xp === 0) return;
  const { error } = await db.rpc('increment_child_balance', { p_child_id: childId, p_stars: stars, p_xp: xp });
  if (error) throw error;
  if (stars !== 0) {
    const { error: txError } = await db.from('star_transactions').insert({ child_id: childId, amount: stars, source, reference_id: referenceId });
    if (txError) throw txError;
  }
  if (xp !== 0) {
    const { error: txError } = await db.from('xp_transactions').insert({ child_id: childId, amount: xp, source, reference_id: referenceId });
    if (txError) throw txError;
  }
}

// Writes the streak exactly as the reducer computed it (if it changed), so
// the database can never drift from what the child sees.
async function syncStreak(childId: string, prevState: AppState, nextState: AppState) {
  const before = prevState.streaks[childId];
  const next = nextState.streaks[childId];
  if (!next || next === before) return;
  const db = must();
  const { error } = await db.from('streaks').upsert({
    child_id: childId,
    current_streak: next.currentStreak,
    longest_streak: next.longestStreak,
    last_completed_date: next.lastCompletedDate,
    freeze_tokens_available: next.freezeTokensAvailable,
    freeze_tokens_used: next.freezeTokensUsed,
  });
  if (error) throw error;
}

function challengeRow(challenge: Challenge) {
  return {
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    category: challenge.category,
    kind: challenge.kind,
    difficulty: challenge.difficulty,
    requires_approval: challenge.requiresApproval,
    recurrence: challenge.recurrence,
    assigned_to: challenge.assignedTo,
    created_by: challenge.createdBy,
    quiz: challenge.quiz ?? null,
    memory_symbols: challenge.memorySymbols ?? null,
    draw_prompts: challenge.drawPrompts ?? null,
    comparison_icons: challenge.comparisonIcons ?? null,
    missing_icons: challenge.missingIcons ?? null,
    due_date: challenge.dueDate ?? null,
    weekday: challenge.weekday ?? null,
    active: challenge.active,
  };
}

export async function syncActionToSupabase(action: Action, prevState: AppState, nextState: AppState): Promise<void> {
  const db = must();

  switch (action.type) {
    case 'COMPLETE_QUIZ': {
      const challenge = prevState.challenges.find((c) => c.id === action.challengeId);
      if (!challenge) return;
      const date = todayISO();
      const reward = computeReward(prevState.scoringConfig, challenge.difficulty, challenge.category);
      const { error } = await db.from('challenge_completions').insert({
        id: action.completionId ?? makeId(),
        challenge_id: challenge.id,
        child_id: action.childId,
        date,
        status: 'completed',
        stars_earned: reward.stars,
        xp_earned: reward.xp,
        score: { correct: action.correctCount, total: action.totalQuestions, details: action.details, ...(action.level ? { level: action.level } : {}) },
        completed_at: new Date().toISOString(),
      });
      if (error) throw error;
      await syncBalanceDelta(action.childId, `Challenge: ${challenge.title}`, challenge.id, prevState, nextState);
      await syncStreak(action.childId, prevState, nextState);
      return;
    }
    case 'COMPLETE_TASK': {
      const challenge = prevState.challenges.find((c) => c.id === action.challengeId);
      if (!challenge) return;
      const date = todayISO();
      const reward = computeReward(prevState.scoringConfig, challenge.difficulty, challenge.category);
      const status = challenge.requiresApproval ? 'awaiting_approval' : 'completed';
      const { error } = await db.from('challenge_completions').insert({
        id: action.completionId ?? makeId(),
        challenge_id: challenge.id,
        child_id: action.childId,
        date,
        status,
        stars_earned: reward.stars,
        xp_earned: reward.xp,
        note: action.note ?? null,
        completed_at: new Date().toISOString(),
      });
      if (error) throw error;
      await syncBalanceDelta(action.childId, `Challenge: ${challenge.title}`, challenge.id, prevState, nextState);
      await syncStreak(action.childId, prevState, nextState);
      return;
    }
    case 'RESOLVE_APPROVAL': {
      const completion = prevState.completions.find((c) => c.id === action.completionId);
      if (!completion || completion.status !== 'awaiting_approval') return;
      const status = action.approve ? 'approved' : 'rejected';
      const { error } = await db
        .from('challenge_completions')
        .update({ status, resolved_at: new Date().toISOString() })
        .eq('id', action.completionId);
      if (error) throw error;
      if (action.approve) {
        const challenge = prevState.challenges.find((c) => c.id === completion.challengeId);
        await syncBalanceDelta(completion.childId, `Challenge: ${challenge?.title ?? ''}`, completion.challengeId, prevState, nextState);
        await syncStreak(completion.childId, prevState, nextState);
      }
      return;
    }
    case 'UNDO_COMPLETION': {
      const completion = prevState.completions.find((c) => c.id === action.completionId);
      if (!completion) return;
      const wasCredited = completion.status === 'completed' || completion.status === 'approved';
      const { error } = await db.from('challenge_completions').delete().eq('id', action.completionId);
      if (error) throw error;
      if (wasCredited) {
        const challenge = prevState.challenges.find((c) => c.id === completion.challengeId);
        await syncBalanceDelta(completion.childId, `Undo: ${challenge?.title ?? ''}`, completion.challengeId, prevState, nextState);
      }
      return;
    }
    case 'REDEEM_REWARD': {
      const reward = prevState.rewards.find((r) => r.id === action.rewardId);
      const child = prevState.children.find((c) => c.id === action.childId);
      if (!reward || !child || child.stars < reward.cost || !reward.active) return;
      const { error } = await db.from('reward_redemptions').insert({
        id: action.redemptionId ?? makeId(),
        child_id: child.id,
        reward_id: reward.id,
        reward_name: reward.name,
        cost: reward.cost,
        status: 'pending',
      });
      if (error) throw error;
      await syncBalanceDelta(child.id, `Reward: ${reward.name}`, reward.id, prevState, nextState);
      return;
    }
    case 'RESOLVE_REDEMPTION': {
      const redemption = prevState.redemptions.find((r) => r.id === action.redemptionId);
      if (!redemption) return;
      const { error } = await db
        .from('reward_redemptions')
        .update({ status: action.status, resolved_at: new Date().toISOString() })
        .eq('id', action.redemptionId);
      if (error) throw error;
      if (action.status === 'rejected' && redemption.status === 'pending') {
        await syncBalanceDelta(redemption.childId, `Refund: ${redemption.rewardName}`, redemption.id, prevState, nextState);
      }
      return;
    }
    case 'ADD_CHALLENGE': {
      const { error } = await db.from('challenges').insert(challengeRow(action.challenge));
      if (error) throw error;
      return;
    }
    case 'UPDATE_CHALLENGE': {
      const { error } = await db.from('challenges').update(challengeRow(action.challenge)).eq('id', action.challenge.id);
      if (error) throw error;
      return;
    }
    case 'SET_CHALLENGE_ACTIVE': {
      const { error } = await db.from('challenges').update({ active: action.active }).eq('id', action.challengeId);
      if (error) throw error;
      return;
    }
    case 'DELETE_CHALLENGE': {
      const { error } = await db.from('challenges').delete().eq('id', action.challengeId);
      if (error) throw error;
      return;
    }
    case 'ADD_REWARD': {
      const { error } = await db
        .from('rewards')
        .insert({ id: action.reward.id, name: action.reward.name, cost: action.reward.cost, active: action.reward.active, assigned_to: action.reward.assignedTo });
      if (error) throw error;
      return;
    }
    case 'UPDATE_REWARD': {
      const { error } = await db
        .from('rewards')
        .update({ name: action.reward.name, cost: action.reward.cost, active: action.reward.active, assigned_to: action.reward.assignedTo })
        .eq('id', action.reward.id);
      if (error) throw error;
      return;
    }
    case 'DELETE_REWARD': {
      const { error } = await db.from('rewards').delete().eq('id', action.rewardId);
      if (error) throw error;
      return;
    }
    case 'UPDATE_SCORING_CONFIG': {
      const { error } = await db
        .from('scoring_config')
        .update({
          reward_table: action.config.table,
          helping_others_bonus_pct: action.config.helpingOthersBonusPct,
          min_challenges_for_streak: action.config.minChallengesForStreak,
          monthly_freeze_tokens: action.config.monthlyFreezeTokens,
          egg_unlock_threshold: action.config.eggUnlockThreshold,
        })
        .eq('id', 1);
      if (error) throw error;
      return;
    }
    case 'SET_PARENT_PIN': {
      const { error } = await db.from('app_settings').update({ parent_pin: action.pin }).eq('id', 1);
      if (error) throw error;
      return;
    }
    case 'SET_LANGUAGE': {
      const { error } = await db.from('app_settings').update({ language: action.language }).eq('id', 1);
      if (error) throw error;
      return;
    }
    case 'UPDATE_CHILD_NAME': {
      const { error } = await db.from('children').update({ name: action.name }).eq('id', action.childId);
      if (error) throw error;
      return;
    }
    case 'SET_QUIZ_LEVEL': {
      const child = nextState.children.find((c) => c.id === action.childId);
      const { error } = await db.from('children').update({ quiz_levels: child?.quizLevels ?? {} }).eq('id', action.childId);
      if (error) throw error;
      return;
    }
    case 'ADJUST_STARS': {
      await syncBalanceDelta(action.childId, action.reason, 'manual', prevState, nextState);
      return;
    }
    case 'SET_BALANCE': {
      await syncBalanceDelta(action.childId, action.reason, 'manual-set', prevState, nextState);
      return;
    }
    case 'UNLOCK_ITEM': {
      const already = prevState.childUnlocks.some((u) => u.childId === action.childId && u.itemId === action.itemId);
      if (already) return;
      const { error } = await db.from('child_unlocks').insert({ child_id: action.childId, item_id: action.itemId });
      if (error) throw error;
      return;
    }
    case 'EQUIP_FAMILY': {
      const { error } = await db.from('children').update({ equipped_family: action.familyId }).eq('id', action.childId);
      if (error) throw error;
      return;
    }
    case 'SELECT_EGG': {
      const child = prevState.children.find((c) => c.id === action.childId);
      const egg = prevState.eggDefs.find((e) => e.id === action.eggId);
      if (!child || !egg) return;
      const hasActiveEgg = prevState.childEggs.some((e) => e.childId === child.id && e.status === 'selected');
      if (hasActiveEgg) return;
      const { error } = await db.from('child_eggs').insert({
        id: action.childEggId ?? makeId(),
        child_id: child.id,
        egg_id: egg.id,
        starting_xp: child.xp,
        required_xp: egg.requiredXp,
        status: 'selected',
      });
      if (error) throw error;
      return;
    }
    case 'HATCH_EGG': {
      const childEgg = prevState.childEggs.find((e) => e.id === action.childEggId);
      if (!childEgg || childEgg.status !== 'selected') return;
      const child = prevState.children.find((c) => c.id === childEgg.childId);
      const egg = prevState.eggDefs.find((e) => e.id === childEgg.eggId);
      if (!child || !egg) return;
      if (child.xp - childEgg.startingXp < childEgg.requiredXp) return;
      const { error } = await db
        .from('child_eggs')
        .update({ status: 'hatched', hatched_at: new Date().toISOString() })
        .eq('id', childEgg.id);
      if (error) throw error;
      const baseItem = prevState.characterItems.find((i) => i.familyId === egg.familyId && i.stageOrder === 0);
      if (baseItem && !prevState.childUnlocks.some((u) => u.childId === child.id && u.itemId === baseItem.id)) {
        const { error: unlockError } = await db.from('child_unlocks').insert({ child_id: child.id, item_id: baseItem.id });
        if (unlockError) throw unlockError;
      }
      const { error: equipError } = await db.from('children').update({ equipped_family: egg.familyId }).eq('id', child.id);
      if (equipError) throw equipError;
      return;
    }
    case 'RESET_EGG': {
      const { error } = await db.from('child_eggs').delete().eq('id', action.childEggId);
      if (error) throw error;
      return;
    }
    case 'UPDATE_CHARACTER_ITEM': {
      const i = action.item;
      const { error } = await db
        .from('digital_items')
        .update({
          name: i.name,
          name_he: i.nameHe,
          emoji: i.emoji,
          xp_requirement: i.xpRequirement,
          min_age: i.minAge,
          max_age: i.maxAge,
          active: i.active,
        })
        .eq('id', i.id);
      if (error) throw error;
      return;
    }
    case 'UPDATE_EGG_DEF': {
      const e = action.egg;
      const { error } = await db
        .from('egg_defs')
        .update({ name: e.name, name_he: e.nameHe, emoji: e.emoji, required_xp: e.requiredXp, min_age: e.minAge, max_age: e.maxAge, active: e.active })
        .eq('id', e.id);
      if (error) throw error;
      return;
    }
    case 'RESET_ALL':
      // Deliberately not synced: resetting is local-only when Supabase is
      // configured, so a parent can't accidentally wipe real family history
      // from a settings-screen button. Wipe/reseed the Supabase project
      // directly (SQL) if that's genuinely what's wanted.
      return;
    case 'HYDRATE':
      return;
    default:
      return;
  }
}

/**
 * THE ONLY FILE YOU NEED TO EDIT FOR YOUR PERSONAL RULES.
 *
 * Put your real student ID below. Rules A, B and C are then worked out
 * automatically by deriveRules() (see src/logic/rules.ts), and every screen
 * and every test reads them from RULES, so the whole app follows your ID.
 *
 * If the submission page shows different rules for your ID, set them in
 * RULE_OVERRIDES instead of changing the logic, e.g.
 *   export const RULE_OVERRIDES = { soonThreshold: 4 };
 */
import { deriveRules, Rules } from '../logic/rules';

export const STUDENT_NAME = 'Maria Fadi Akiki';

// 202400005 -> A: last digit 5 -> 2 days; B: second-to-last 0 (even) -> by expiry date;
// C: digit sum 13, 13 % 3 = 1 -> storage location.
export const STUDENT_ID = '202400005';

export const RULE_OVERRIDES: Partial<Rules> = {};

export const RULES: Rules = { ...deriveRules(STUDENT_ID), ...RULE_OVERRIDES };

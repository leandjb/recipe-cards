import { appliancesRule } from './appliances.ts';
import { celsiusRule } from './celsius.ts';
import { dietRule } from './diets.ts';
import { hygieneRule } from './hygiene.ts';
import { lowCarbRule } from './low-carb.ts';
import { provenanceRule } from './provenance.ts';
import type { ContentRule } from './rule.ts';
import { sanityRule } from './sanity.ts';
import { voiceRule } from './voice.ts';

export const contentRules: readonly ContentRule[] = Object.freeze([
  voiceRule,
  dietRule,
  lowCarbRule,
  celsiusRule,
  hygieneRule,
  sanityRule,
  provenanceRule,
  appliancesRule,
]);

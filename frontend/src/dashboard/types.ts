import type { ComponentType } from 'react';

export type Lang = 'ar' | 'en';
export type CompanyScope = 'holding' | 'gym' | 'restaurant' | 'manufacturing';
export type View =
  | 'executive' | 'core' | 'finance' | 'aging' | 'returns' | 'withholdingTax' | 'exciseTax' | 'zakatIncomeTax' | 'budget' | 'transactions' | 'inventory' | 'operationalControls'
  | 'commerce' | 'crm' | 'treasury' | 'leases' | 'assets' | 'prepaids' | 'accruals'
  | 'gym' | 'restaurant' | 'manufacturing' | 'quality' | 'foodSafety' | 'hr'
  | 'workbench' | 'finalCompletion' | 'close' | 'assurance' | 'compliance' | 'security' | 'accessGovernance' | 'fx' | 'audit' | 'it';

export type NavItem = {
  key: View;
  ar: string;
  en: string;
  icon: ComponentType<{size?: number}>;
  scope: CompanyScope[];
};

import { SubAccount, SubAccountTransaction, SubAccountReleaseMethod } from '../types/prd';

export const SUB_ACCOUNT_AUTO_APPROVE_THRESHOLD = 5;
export const SUB_ACCOUNT_MANUAL_APPROVAL_THRESHOLD = 50;
export const SUB_ACCOUNT_OWNER_OFFLINE_AUTO_APPROVE = 5;

export function createSubAccount(params: {
  ownerId: string;
  userId: string;
  dashboardOrigin: SubAccount['dashboardOrigin'];
  initialBalanceUsd: number;
  initialBalanceZig?: number;
  dailyLimitUsd?: number;
  weeklyLimitUsd?: number;
  monthlyLimitUsd?: number;
  perTransactionLimitUsd?: number;
  perVendorLimitUsd?: number;
  expiryDate?: string;
  allowedCategories?: string[];
  allowedVendors?: string[];
  allowedRoutes?: string[];
  allowedDrivers?: string[];
  allowedTaskers?: string[];
  allowWithdrawal?: boolean;
  requireApproval?: boolean;
  qrCodeRelease?: boolean;
  perShopAllocations?: { shopId: string; amountUsd: number }[];
}): SubAccount {
  const now = new Date().toISOString();
  return {
    id: `SUB-${Date.now().toString(36).toUpperCase()}`,
    ownerId: params.ownerId,
    userId: params.userId,
    dashboardOrigin: params.dashboardOrigin,
    balanceUsd: params.initialBalanceUsd,
    balanceZig: params.initialBalanceZig ?? 0,
    initialBalanceUsd: params.initialBalanceUsd,
    initialBalanceZig: params.initialBalanceZig ?? 0,
    dailyLimitUsd: params.dailyLimitUsd ?? 0,
    weeklyLimitUsd: params.weeklyLimitUsd ?? 0,
    monthlyLimitUsd: params.monthlyLimitUsd ?? 0,
    perTransactionLimitUsd: params.perTransactionLimitUsd ?? 0,
    perVendorLimitUsd: params.perVendorLimitUsd ?? 0,
    expiryDate: params.expiryDate,
    status: 'active',
    allowedCategories: params.allowedCategories ?? [],
    allowedVendors: params.allowedVendors ?? [],
    allowedRoutes: params.allowedRoutes ?? [],
    allowedDrivers: params.allowedDrivers ?? [],
    allowedTaskers: params.allowedTaskers ?? [],
    allowWithdrawal: params.allowWithdrawal ?? false,
    requireApproval: params.requireApproval ?? false,
    qrCodeRelease: params.qrCodeRelease ?? false,
    perShopAllocations: params.perShopAllocations ?? [],
    dailySpentUsd: 0,
    weeklySpentUsd: 0,
    monthlySpentUsd: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function isSubAccountActive(sub: SubAccount, now: Date = new Date()): boolean {
  if (sub.status !== 'active') return false;
  if (sub.expiryDate && new Date(sub.expiryDate) < now) return false;
  return true;
}

export function isSubAccountLowBalance(sub: SubAccount): boolean {
  return sub.balanceUsd < sub.initialBalanceUsd * 0.1;
}

export function checkSubAccountLimits(
  sub: SubAccount,
  amountUsd: number
): { allowed: boolean; reason?: string } {
  if (!isSubAccountActive(sub)) return { allowed: false, reason: 'Sub-account is not active' };
  if (sub.balanceUsd < amountUsd) return { allowed: false, reason: 'Insufficient balance' };
  if (sub.perTransactionLimitUsd > 0 && amountUsd > sub.perTransactionLimitUsd) {
    return {
      allowed: false,
      reason: `Exceeds per-transaction limit of $${sub.perTransactionLimitUsd}`,
    };
  }
  if (sub.dailyLimitUsd > 0 && sub.dailySpentUsd + amountUsd > sub.dailyLimitUsd) {
    return { allowed: false, reason: `Exceeds daily limit of $${sub.dailyLimitUsd}` };
  }
  if (sub.weeklyLimitUsd > 0 && sub.weeklySpentUsd + amountUsd > sub.weeklyLimitUsd) {
    return { allowed: false, reason: `Exceeds weekly limit of $${sub.weeklyLimitUsd}` };
  }
  if (sub.monthlyLimitUsd > 0 && sub.monthlySpentUsd + amountUsd > sub.monthlyLimitUsd) {
    return { allowed: false, reason: `Exceeds monthly limit of $${sub.monthlyLimitUsd}` };
  }
  return { allowed: true };
}

export function checkVendorAllowed(sub: SubAccount, vendor: string): boolean {
  if (sub.allowedVendors.length === 0) return true;
  return sub.allowedVendors.includes(vendor);
}

export function checkCategoryAllowed(sub: SubAccount, category: string): boolean {
  if (sub.allowedCategories.length === 0) return true;
  return sub.allowedCategories.includes(category);
}

export function checkPerShopAllocation(
  sub: SubAccount,
  shopId: string,
  amountUsd: number
): boolean {
  const allocation = sub.perShopAllocations.find((a) => a.shopId === shopId);
  if (!allocation) return true;
  return amountUsd <= allocation.amountUsd;
}

export function evaluateReleaseApproval(
  sub: SubAccount,
  amountUsd: number,
  vendor: string,
  ownerOnline: boolean
): { requiresApproval: boolean; autoApprove: boolean; reason: string } {
  if (sub.allowedVendors.includes(vendor)) {
    return { requiresApproval: false, autoApprove: true, reason: 'Trusted vendor — auto-approved' };
  }
  if (sub.requireApproval === false && amountUsd < SUB_ACCOUNT_AUTO_APPROVE_THRESHOLD) {
    return { requiresApproval: false, autoApprove: true, reason: 'Small amount — auto-approved' };
  }
  if (amountUsd > SUB_ACCOUNT_MANUAL_APPROVAL_THRESHOLD) {
    return {
      requiresApproval: true,
      autoApprove: false,
      reason: 'Large amount — manual approval required',
    };
  }
  if (!ownerOnline && amountUsd <= SUB_ACCOUNT_OWNER_OFFLINE_AUTO_APPROVE) {
    return {
      requiresApproval: false,
      autoApprove: true,
      reason: 'Owner offline — auto-approved up to $5',
    };
  }
  return { requiresApproval: true, autoApprove: false, reason: 'Approval required' };
}

export function processSubAccountSpend(
  sub: SubAccount,
  amountUsd: number,
  vendor: string,
  category: string,
  method: SubAccountReleaseMethod
): { updated: SubAccount; transaction: SubAccountTransaction; success: boolean; reason?: string } {
  const limitCheck = checkSubAccountLimits(sub, amountUsd);
  if (!limitCheck.allowed) {
    return {
      updated: sub,
      transaction: createSubAccountTransaction(
        sub.id,
        vendor,
        amountUsd,
        category,
        method,
        'blocked'
      ),
      success: false,
      reason: limitCheck.reason,
    };
  }
  if (!checkVendorAllowed(sub, vendor)) {
    return {
      updated: sub,
      transaction: createSubAccountTransaction(
        sub.id,
        vendor,
        amountUsd,
        category,
        method,
        'blocked'
      ),
      success: false,
      reason: 'Vendor not allowed',
    };
  }
  if (!checkCategoryAllowed(sub, category)) {
    return {
      updated: sub,
      transaction: createSubAccountTransaction(
        sub.id,
        vendor,
        amountUsd,
        category,
        method,
        'blocked'
      ),
      success: false,
      reason: 'Category not allowed',
    };
  }

  const updated: SubAccount = {
    ...sub,
    balanceUsd: Math.round((sub.balanceUsd - amountUsd) * 100) / 100,
    dailySpentUsd: Math.round((sub.dailySpentUsd + amountUsd) * 100) / 100,
    weeklySpentUsd: Math.round((sub.weeklySpentUsd + amountUsd) * 100) / 100,
    monthlySpentUsd: Math.round((sub.monthlySpentUsd + amountUsd) * 100) / 100,
    updatedAt: new Date().toISOString(),
  };

  return {
    updated,
    transaction: createSubAccountTransaction(
      sub.id,
      vendor,
      amountUsd,
      category,
      method,
      'completed'
    ),
    success: true,
  };
}

export function createSubAccountTransaction(
  subAccountId: string,
  vendor: string,
  amountUsd: number,
  category: string,
  method: SubAccountReleaseMethod,
  status: SubAccountTransaction['status']
): SubAccountTransaction {
  return {
    id: `SAT-${Date.now().toString(36).toUpperCase()}`,
    subAccountId,
    vendor,
    amountUsd,
    category,
    method,
    status,
    createdAt: new Date().toISOString(),
  };
}

export function generateQRCodePayload(
  subAccountId: string,
  amountUsd: number,
  vendor: string
): string {
  return JSON.stringify({
    type: 'subaccount_release',
    subAccountId,
    amountUsd,
    vendor,
    timestamp: Date.now(),
  });
}

export function generateSmsPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function topUpSubAccount(sub: SubAccount, amountUsd: number): SubAccount {
  return {
    ...sub,
    balanceUsd: Math.round((sub.balanceUsd + amountUsd) * 100) / 100,
    updatedAt: new Date().toISOString(),
  };
}

export function suspendSubAccount(sub: SubAccount): SubAccount {
  return { ...sub, status: 'suspended', updatedAt: new Date().toISOString() };
}

export function reactivateSubAccount(sub: SubAccount): SubAccount {
  return { ...sub, status: 'active', updatedAt: new Date().toISOString() };
}

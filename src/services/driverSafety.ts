import {
  DriverVerification,
  SobrietyCheck,
  SobrietyCheckResult,
  SobrietyStatus,
  SobrietyTrigger,
  VerificationDocument,
  VerificationStatus,
  VehicleDocumentUpload,
} from '../types';

export const MIN_DRIVER_AGE = 18;
export const SOBRIETY_REACTION_THRESHOLD_MS = 300;
export const SOBRIETY_BLOCK_HOURS = 4;
export const REPORT_BLOCK_HOURS = 24;
export const SOBRIETY_DECLARATION_HOURS = 12;

export const VEHICLE_DOCUMENTS: VehicleDocumentUpload[] = [
  {
    id: 'vehicle-registration',
    type: 'vehicle_registration',
    label: 'Vehicle Registration',
    status: 'approved',
    iconName: 'file-document',
  },
  {
    id: 'insurance',
    type: 'insurance',
    label: 'Insurance Certificate',
    status: 'approved',
    iconName: 'shield-check',
  },
  {
    id: 'roadworthy',
    type: 'roadworthy_certificate',
    label: 'Roadworthy Certificate',
    status: 'approved',
    iconName: 'car-wrench',
  },
  {
    id: 'vehicle-photos',
    type: 'vehicle_photo',
    label: 'Vehicle Photos (Front, Back, Sides)',
    status: 'approved',
    iconName: 'camera',
  },
];

export function calculateAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function verifyAge(dateOfBirth: string): { passed: boolean; age: number; message: string } {
  const age = calculateAge(dateOfBirth);
  if (age >= MIN_DRIVER_AGE) {
    return { passed: true, age, message: `Age verified: you are ${age} years old.` };
  }
  return {
    passed: false,
    age,
    message:
      'You must be at least 18 years old to drive on Tiendesei. Your application has been rejected.',
  };
}

export function validateDriverLicense(params: {
  licenseNumber: string;
  expiryDate: string;
  licenseClass: string;
}): { passed: boolean; message: string; licenseExpiry?: string; licenseClass?: string } {
  const licenseRegex = /^[A-Za-z0-9]{8,12}$/;
  if (!licenseRegex.test(params.licenseNumber)) {
    return {
      passed: false,
      message: 'We could not verify your license. Please upload a clearer photo.',
    };
  }

  const expiry = new Date(params.expiryDate);
  const now = new Date();
  if (isNaN(expiry.getTime())) {
    return {
      passed: false,
      message: 'Could not read your license expiry date. Please upload a clearer photo.',
    };
  }
  if (expiry < now) {
    return {
      passed: false,
      message: "Your driver's license is expired. Please renew it and upload the new license.",
    };
  }

  return {
    passed: true,
    message: `License verified: Class ${params.licenseClass} (Expiry: ${params.expiryDate})`,
    licenseExpiry: params.expiryDate,
    licenseClass: params.licenseClass,
  };
}

export function validateDocumentExpiry(
  expiryDate: string,
  documentName: string
): { passed: boolean; message: string } {
  const expiry = new Date(expiryDate);
  const now = new Date();
  if (isNaN(expiry.getTime())) {
    return {
      passed: false,
      message: `Could not read the expiry date. Please upload a clearer photo of your ${documentName}.`,
    };
  }
  if (expiry < now) {
    return {
      passed: false,
      message: `Your ${documentName} is expired. Please renew it and upload the new document.`,
    };
  }
  return { passed: true, message: `${documentName} is valid and unexpired.` };
}

export function evaluateSobriety(reactionTimeMs: number): SobrietyCheckResult {
  if (reactionTimeMs <= SOBRIETY_REACTION_THRESHOLD_MS) {
    return {
      passed: true,
      reactionTimeMs,
      message: `Reaction Time: ${reactionTimeMs} ms — You are cleared to drive.`,
    };
  }

  const blockedUntil = new Date();
  blockedUntil.setHours(blockedUntil.getHours() + SOBRIETY_BLOCK_HOURS);

  return {
    passed: false,
    reactionTimeMs,
    blockedUntil: blockedUntil.toISOString(),
    message: `Reaction Time: ${reactionTimeMs} ms — You are not cleared to drive. You will be blocked for ${SOBRIETY_BLOCK_HOURS} hours.`,
  };
}

export function getSobrietyBlockDuration(trigger: SobrietyTrigger): number {
  return trigger === 'report' ? REPORT_BLOCK_HOURS : SOBRIETY_BLOCK_HOURS;
}

export function getBlockedUntil(trigger: SobrietyTrigger): string {
  const blockedUntil = new Date();
  const hours = getSobrietyBlockDuration(trigger);
  blockedUntil.setHours(blockedUntil.getHours() + hours);
  return blockedUntil.toISOString();
}

export function isSobrietyBlocked(check: SobrietyCheck | null, now: Date = new Date()): boolean {
  if (!check?.blockedUntil) return false;
  return new Date(check.blockedUntil) > now;
}

export function getPenaltyForViolation(violations: number): {
  blockHours: number;
  message: string;
  permanentBan: boolean;
} {
  if (violations >= 3) {
    return {
      blockHours: 0,
      message: 'Permanent ban: You have exceeded the maximum number of violations.',
      permanentBan: true,
    };
  }
  if (violations === 2) {
    return {
      blockHours: 24,
      message: 'Second offense: you are blocked from driving for 24 hours.',
      permanentBan: false,
    };
  }
  return {
    blockHours: SOBRIETY_BLOCK_HOURS,
    message: `First offense: you are blocked from driving for ${SOBRIETY_BLOCK_HOURS} hours.`,
    permanentBan: false,
  };
}

export function formatBlockedUntil(isoDate: string): string {
  const date = new Date(isoDate);
  return (
    date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }) +
    ' ' +
    date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  );
}

export function getSobrietyDeclarationExpiry(from: Date = new Date()): string {
  const expiry = new Date(from);
  expiry.setHours(expiry.getHours() + SOBRIETY_DECLARATION_HOURS);
  return expiry.toISOString();
}

export function isDeclarationValid(expiresAt: string, now: Date = new Date()): boolean {
  return new Date(expiresAt) > now;
}

export function getComplianceItems(verification: DriverVerification): {
  iconName: string;
  label: string;
  status: 'verified' | 'pending' | 'rejected';
  detail: string;
}[] {
  return [
    {
      iconName: 'fingerprint',
      label: 'Age Verification',
      status: verification.ageVerified ? 'verified' : 'pending',
      detail:
        verification.ageVerified && verification.age
          ? `Verified (${verification.age} years old)`
          : 'Pending verification',
    },
    {
      iconName: 'card-account-details',
      label: "Driver's License",
      status: verification.licenseVerified ? 'verified' : 'pending',
      detail: verification.licenseVerified
        ? `Verified (Class ${verification.licenseClass || '—'}, Exp: ${verification.licenseExpiry || '—'})`
        : 'Pending verification',
    },
    {
      iconName: 'car',
      label: 'Vehicle Registration',
      status: verification.vehicleRegistrationVerified ? 'verified' : 'pending',
      detail: verification.vehicleRegistrationVerified
        ? `Verified (Exp: ${verification.vehicleRegistrationExpiry || '—'})`
        : 'Pending verification',
    },
    {
      iconName: 'shield-check',
      label: 'Insurance',
      status: verification.insuranceVerified ? 'verified' : 'pending',
      detail: verification.insuranceVerified
        ? `Verified (Exp: ${verification.insuranceExpiry || '—'})`
        : 'Pending verification',
    },
    {
      iconName: 'car-wrench',
      label: 'Roadworthy Certificate',
      status: verification.roadworthyVerified ? 'verified' : 'pending',
      detail: verification.roadworthyVerified
        ? `Verified (Exp: ${verification.roadworthyExpiry || '—'})`
        : 'Pending verification',
    },
  ];
}

export function getOverallComplianceStatus(verification: DriverVerification): VerificationStatus {
  if (verification.sobrietyStatus === 'blocked') return 'rejected';
  if (
    verification.ageVerified &&
    verification.licenseVerified &&
    verification.vehicleRegistrationVerified &&
    verification.insuranceVerified &&
    verification.roadworthyVerified
  ) {
    return 'approved';
  }
  return verification.overallStatus || 'pending';
}

export function createSobrietyCheck(params: {
  driverId: string;
  driverName: string;
  triggeredBy: SobrietyTrigger;
  reportedBy?: string;
  reportReason?: string;
}): SobrietyCheck {
  return {
    id: `SC-${Date.now().toString(36).toUpperCase()}`,
    driverId: params.driverId,
    driverName: params.driverName,
    reactionTimeMs: null,
    result: null,
    status: 'pending',
    triggeredBy: params.triggeredBy,
    reportedBy: params.reportedBy,
    reportReason: params.reportReason,
    createdAt: new Date().toISOString(),
  };
}

export function createDriverReportCheck(params: {
  driverId: string;
  driverName: string;
  reporterName: string;
  reason?: string;
}): SobrietyCheck {
  const blockedUntil = new Date();
  blockedUntil.setHours(blockedUntil.getHours() + REPORT_BLOCK_HOURS);
  return {
    id: `SC-${Date.now().toString(36).toUpperCase()}`,
    driverId: params.driverId,
    driverName: params.driverName,
    reactionTimeMs: null,
    result: null,
    status: 'completed',
    blockedUntil: blockedUntil.toISOString(),
    triggeredBy: 'report',
    reportedBy: params.reporterName,
    reportReason: params.reason,
    createdAt: new Date().toISOString(),
  };
}

export function buildBlockUntil(blockHours: number, from: Date = new Date()): string {
  const until = new Date(from);
  until.setHours(until.getHours() + blockHours);
  return until.toISOString();
}

export function isPermanentlyBanned(
  verification: Pick<DriverVerification, 'sobrietyStatus' | 'sobrietyViolations'>
): boolean {
  return verification.sobrietyStatus === 'blocked' && verification.sobrietyViolations >= 3;
}

export function recordSobrietyResult(
  check: SobrietyCheck,
  reactionTimeMs: number
): { updatedCheck: SobrietyCheck; result: SobrietyCheckResult } {
  const result = evaluateSobriety(reactionTimeMs);
  return {
    updatedCheck: {
      ...check,
      reactionTimeMs,
      result: result.passed ? 'pass' : 'fail',
      status: 'completed',
      blockedUntil: result.blockedUntil,
    },
    result,
  };
}

export function buildInitialDriverVerification(params: {
  driverId: string;
  driverName: string;
  driverPhone: string;
}): DriverVerification {
  const now = new Date().toISOString();
  return {
    id: `DV-${Date.now().toString(36).toUpperCase()}`,
    driverId: params.driverId,
    driverName: params.driverName,
    driverPhone: params.driverPhone,
    ageVerified: true,
    ageVerifiedAt: now,
    age: 24,
    licenseVerified: true,
    licenseVerifiedAt: now,
    licenseExpiry: '2028-01-01',
    licenseClass: '4',
    vehicleRegistrationVerified: true,
    vehicleRegistrationVerifiedAt: now,
    vehicleRegistrationExpiry: '2027-06-01',
    insuranceVerified: true,
    insuranceVerifiedAt: now,
    insuranceExpiry: '2027-03-01',
    roadworthyVerified: true,
    roadworthyVerifiedAt: now,
    roadworthyExpiry: '2027-04-01',
    sobrietyStatus: 'clear',
    sobrietyViolations: 0,
    overallStatus: 'approved',
    documents: [
      {
        id: 'doc-age-1',
        type: 'national_id',
        fileName: 'national_id.jpg',
        uploadedAt: now,
        status: 'approved',
        verifiedAt: now,
        metadata: { dateOfBirth: '2002-05-15' },
      },
      {
        id: 'doc-license-1',
        type: 'driver_license',
        fileName: 'driver_license.jpg',
        uploadedAt: now,
        status: 'approved',
        verifiedAt: now,
        expiryDate: '2028-01-01',
        metadata: { licenseNumber: 'DL12345678', licenseClass: '4' },
      },
      {
        id: 'doc-reg-1',
        type: 'vehicle_registration',
        fileName: 'registration.jpg',
        uploadedAt: now,
        status: 'approved',
        verifiedAt: now,
        expiryDate: '2027-06-01',
      },
      {
        id: 'doc-ins-1',
        type: 'insurance',
        fileName: 'insurance.jpg',
        uploadedAt: now,
        status: 'approved',
        verifiedAt: now,
        expiryDate: '2027-03-01',
      },
      {
        id: 'doc-roadworthy-1',
        type: 'roadworthy_certificate',
        fileName: 'roadworthy.jpg',
        uploadedAt: now,
        status: 'approved',
        verifiedAt: now,
        expiryDate: '2027-04-01',
      },
      {
        id: 'doc-photos-1',
        type: 'vehicle_photo',
        fileName: 'vehicle_photos.zip',
        uploadedAt: now,
        status: 'approved',
        verifiedAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function buildVerificationDocuments(
  verification: DriverVerification
): VerificationDocument[] {
  return verification.documents;
}

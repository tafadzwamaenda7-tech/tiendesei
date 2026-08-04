export type ConciergeRequestStatus =
  'pending' | 'quoting' | 'sourcing' | 'shipped' | 'delivered' | 'cancelled';
export type RequestCategory =
  'groceries' | 'electronics' | 'clothing' | 'medicine' | 'gifts' | 'documents' | 'custom';
export type FulfillmentSpeed = 'economy' | 'standard' | 'express' | 'priority';

export interface ConciergeRequest {
  requestId: string;
  userId: string;
  userName: string;
  category: RequestCategory;
  title: string;
  description: string;
  quantity: number;
  maxBudget: number;
  currency: 'USD' | 'ZiG' | 'GBP';
  destinationCountry: string;
  destinationCity: string;
  recipientName: string;
  recipientPhone: string;
  fulfillmentSpeed: FulfillmentSpeed;
  status: ConciergeRequestStatus;
  quoteAmount: number | null;
  sourcingNotes: string[];
  trackingNumber: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  updatedAt: string;
  isDiaspora: boolean;
}

export interface ConciergeQuote {
  quoteId: string;
  requestId: string;
  itemCost: number;
  serviceFee: number;
  shippingCost: number;
  total: number;
  currency: 'USD' | 'ZiG';
  validUntil: string;
  estimatedDays: number;
  notes: string;
}

let requestCounter = 0;
let quoteCounter = 0;

function generateRequestId(): string {
  requestCounter++;
  return `CQ-${Date.now().toString(36).toUpperCase()}-${requestCounter}`;
}
function generateQuoteId(): string {
  quoteCounter++;
  return `QT-${Date.now().toString(36).toUpperCase()}-${quoteCounter}`;
}

const SHIPPING_COST_MATRIX: Record<string, Record<FulfillmentSpeed, number>> = {
  UK: { economy: 25, standard: 45, express: 85, priority: 150 },
  US: { economy: 35, standard: 60, express: 110, priority: 200 },
  ZA: { economy: 15, standard: 25, express: 50, priority: 90 },
  EU: { economy: 30, standard: 50, express: 95, priority: 170 },
  default: { economy: 20, standard: 35, express: 70, priority: 120 },
};

export function createRequest(params: {
  userId: string;
  userName: string;
  category: RequestCategory;
  title: string;
  description: string;
  quantity?: number;
  maxBudget: number;
  currency?: 'USD' | 'ZiG' | 'GBP';
  destinationCountry: string;
  destinationCity: string;
  recipientName: string;
  recipientPhone: string;
  fulfillmentSpeed: FulfillmentSpeed;
  isDiaspora?: boolean;
}): ConciergeRequest {
  return {
    requestId: generateRequestId(),
    userId: params.userId,
    userName: params.userName,
    category: params.category,
    title: params.title,
    description: params.description,
    quantity: params.quantity ?? 1,
    maxBudget: params.maxBudget,
    currency: params.currency ?? 'USD',
    destinationCountry: params.destinationCountry,
    destinationCity: params.destinationCity,
    recipientName: params.recipientName,
    recipientPhone: params.recipientPhone,
    fulfillmentSpeed: params.fulfillmentSpeed,
    status: 'pending',
    quoteAmount: null,
    sourcingNotes: [],
    trackingNumber: null,
    estimatedDelivery: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDiaspora: params.isDiaspora ?? params.destinationCountry !== 'Zimbabwe',
  };
}

export function generateQuote(request: ConciergeRequest): ConciergeQuote {
  const shippingMatrix =
    SHIPPING_COST_MATRIX[request.destinationCountry.toUpperCase()] ?? SHIPPING_COST_MATRIX.default;
  const serviceFee = Math.round(request.maxBudget * 0.12 * 100) / 100;
  const shippingCost = shippingMatrix[request.fulfillmentSpeed];
  const itemCost = request.maxBudget;
  const total = Math.round((itemCost + serviceFee + shippingCost) * 100) / 100;

  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 7);

  const speedDays = { economy: 14, standard: 10, express: 5, priority: 2 };

  return {
    quoteId: generateQuoteId(),
    requestId: request.requestId,
    itemCost,
    serviceFee,
    shippingCost,
    total,
    currency: 'USD',
    validUntil: validUntil.toISOString(),
    estimatedDays: speedDays[request.fulfillmentSpeed],
    notes: `Shipping to ${request.destinationCountry} via ${request.fulfillmentSpeed} speed (${speedDays[request.fulfillmentSpeed]} day delivery)`,
  };
}

export function acceptQuote(
  request: ConciergeRequest,
  quote: ConciergeQuote
): { request: ConciergeRequest; quote: ConciergeQuote } {
  request.status = 'sourcing';
  request.quoteAmount = quote.total;
  request.estimatedDelivery = new Date(
    Date.now() + quote.estimatedDays * 24 * 60 * 60 * 1000
  ).toISOString();
  request.updatedAt = new Date().toISOString();
  return { request: { ...request }, quote: { ...quote } };
}

export function addSourcingNote(request: ConciergeRequest, note: string): ConciergeRequest {
  request.sourcingNotes.push(note);
  request.updatedAt = new Date().toISOString();
  return { ...request };
}

export function updateTracking(
  request: ConciergeRequest,
  trackingNumber: string
): ConciergeRequest {
  request.trackingNumber = trackingNumber;
  request.status = 'shipped';
  request.updatedAt = new Date().toISOString();
  return { ...request };
}

export function estimateTotalCost(params: {
  itemCost: number;
  destinationCountry: string;
  fulfillmentSpeed: FulfillmentSpeed;
}): {
  itemCost: number;
  serviceFee: number;
  shippingCost: number;
  total: number;
  estimatedDays: number;
} {
  const shippingMatrix =
    SHIPPING_COST_MATRIX[params.destinationCountry.toUpperCase()] ?? SHIPPING_COST_MATRIX.default;
  const serviceFee = Math.round(params.itemCost * 0.12 * 100) / 100;
  const shippingCost = shippingMatrix[params.fulfillmentSpeed];
  const total = Math.round((params.itemCost + serviceFee + shippingCost) * 100) / 100;
  const speedDays = { economy: 14, standard: 10, express: 5, priority: 2 };

  return {
    itemCost: params.itemCost,
    serviceFee,
    shippingCost,
    total,
    estimatedDays: speedDays[params.fulfillmentSpeed],
  };
}

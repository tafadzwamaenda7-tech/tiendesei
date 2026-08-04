export interface PrepPrediction {
  totalPrepTimeMin: number;
  basePrepTimeMin: number;
  complexityFactor: number;
  currentLoadFactor: number;
  remainingTime: number;
  percentComplete: number;
  recommendedDispatchAtPercent: number;
  shouldDispatch: boolean;
  etaWhenDispatched: number;
}

export interface KitchenLoad {
  activeOrders: number;
  queueDepth: number;
  staffAvailable: number;
  avgPrepTime: number;
}

export function calculatePrepTime(
  basePrepTimeMin: number,
  orderComplexity: 'simple' | 'medium' | 'complex' = 'medium',
  currentLoad: KitchenLoad,
  elapsedMin: number
): PrepPrediction {
  const complexityFactors = { simple: 1.0, medium: 1.3, complex: 1.8 };
  const complexityFactor = complexityFactors[orderComplexity];

  const loadRatio = currentLoad.activeOrders / Math.max(1, currentLoad.staffAvailable);
  const loadFactor = 1 + loadRatio * 0.2;
  const queueFactor = 1 + currentLoad.queueDepth * 0.05;

  const totalPrepTime = basePrepTimeMin * complexityFactor * loadFactor * queueFactor;
  const percentComplete = Math.min(100, (elapsedMin / totalPrepTime) * 100);
  const remainingTime = Math.max(0, totalPrepTime - elapsedMin);

  const dispatchThreshold = 0.8;
  const shouldDispatch = percentComplete >= dispatchThreshold * 100;

  const estimatedDispatchEta = shouldDispatch
    ? Math.ceil(remainingTime + 2)
    : Math.ceil(totalPrepTime * (1 - dispatchThreshold) + remainingTime);

  return {
    totalPrepTimeMin: Math.round(totalPrepTime * 10) / 10,
    basePrepTimeMin,
    complexityFactor,
    currentLoadFactor: loadFactor + queueFactor - 1,
    remainingTime: Math.round(remainingTime * 10) / 10,
    percentComplete: Math.round(percentComplete),
    recommendedDispatchAtPercent: dispatchThreshold * 100,
    shouldDispatch,
    etaWhenDispatched: estimatedDispatchEta,
  };
}

export function estimatePrepCompletion(
  prediction: PrepPrediction,
  currentLoad: KitchenLoad
): { optimistic: number; expected: number; pessimistic: number } {
  const base = prediction.totalPrepTimeMin;
  return {
    optimistic: Math.round(base * 0.8),
    expected: Math.round(base),
    pessimistic: Math.round(base * 1.4),
  };
}

export function shouldDispatchDriver(
  prediction: PrepPrediction,
  driverEtaMin: number
): { dispatch: boolean; reason: string; waitTimeForDriver: number } {
  if (prediction.shouldDispatch) {
    return {
      dispatch: true,
      reason: 'Food is nearly ready',
      waitTimeForDriver: Math.abs(Math.round(prediction.remainingTime - driverEtaMin)),
    };
  }

  const timeUntilDispatch =
    (prediction.totalPrepTimeMin * prediction.recommendedDispatchAtPercent) / 100;
  return {
    dispatch: false,
    reason: `Food is ${prediction.percentComplete}% ready. Dispatch when >80%`,
    waitTimeForDriver: Math.ceil(timeUntilDispatch),
  };
}

export function getOrderComplexity(
  itemCount: number,
  hasModifiers: boolean,
  isBulk: boolean
): 'simple' | 'medium' | 'complex' {
  if (isBulk || itemCount > 10) return 'complex';
  if (itemCount > 3 || hasModifiers) return 'medium';
  return 'simple';
}

export function calculateDriverDispatchTime(
  prediction: PrepPrediction,
  driverTravelTimeMin: number
): { dispatchAt: number; foodReadyAt: number; idleTime: number } {
  const dispatchAt = Math.max(0, prediction.totalPrepTimeMin - driverTravelTimeMin);
  return {
    dispatchAt: Math.round(dispatchAt),
    foodReadyAt: Math.round(prediction.totalPrepTimeMin),
    idleTime: Math.round(Math.abs(dispatchAt)),
  };
}

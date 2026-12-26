/**
 * Configurable velocity & anomaly check by email, phone, and IP (§8).
 * Flags suspicious checkouts for manual review with structured reasons.
 */

export interface VelocityThresholds {
    maxPerEmailPerHour: number;
    maxPerPhonePerHour: number;
    maxPerIpPerHour: number;
    highValueThresholdMinor: number;
}

export function getVelocityThresholds(env: NodeJS.ProcessEnv = process.env): VelocityThresholds {
    const int = (key: string, fallback: number): number => {
        const parsed = Number(env[key]);
        return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
    };
    return {
        maxPerEmailPerHour: int('FRAUD_MAX_ORDERS_PER_EMAIL_HOUR', 3),
        maxPerPhonePerHour: int('FRAUD_MAX_ORDERS_PER_PHONE_HOUR', 3),
        maxPerIpPerHour: int('FRAUD_MAX_ORDERS_PER_IP_HOUR', 6),
        highValueThresholdMinor: int('FRAUD_HIGH_VALUE_THRESHOLD_MINOR', 2500000),
    };
}

export interface VelocityCheckInput {
    emailCountLastHour: number;
    phoneCountLastHour: number;
    ipCountLastHour: number;
    orderTotalMinor: number;
    concurrentLockForEmail?: boolean;
    thresholds?: VelocityThresholds;
}

export interface VelocityCheckResult {
    flaggedForReview: boolean;
    reasons: string[];
}

export function evaluateCheckoutVelocity(input: VelocityCheckInput): VelocityCheckResult {
    const t = input.thresholds ?? getVelocityThresholds();
    const reasons: string[] = [];

    if (input.emailCountLastHour >= t.maxPerEmailPerHour) {
        reasons.push(`email_velocity:${input.emailCountLastHour}>=${t.maxPerEmailPerHour}`);
    }
    if (input.phoneCountLastHour >= t.maxPerPhonePerHour) {
        reasons.push(`phone_velocity:${input.phoneCountLastHour}>=${t.maxPerPhonePerHour}`);
    }
    if (input.ipCountLastHour >= t.maxPerIpPerHour) {
        reasons.push(`ip_velocity:${input.ipCountLastHour}>=${t.maxPerIpPerHour}`);
    }
    if (input.orderTotalMinor >= t.highValueThresholdMinor) {
        reasons.push(`high_value:${input.orderTotalMinor}>=${t.highValueThresholdMinor}`);
    }
    if (input.concurrentLockForEmail) {
        reasons.push('concurrent_checkout_same_email');
    }

    return {
        flaggedForReview: reasons.length > 0,
        reasons,
    };
}

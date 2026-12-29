"""Explainable merchant monitoring policy; never a predictive or causal score."""
from decimal import Decimal


def risk_reasons(row):
    reasons = []
    if row['delivery_observed'] >= 20 and row['late_rate'] is not None and row['late_rate'] > Decimal('.20'):
        reasons.append('Late delivery >20% (at least 20 observed deliveries)')
    if row['orders'] >= 20 and row['cancellation_rate'] > Decimal('.05'):
        reasons.append('Cancellation >5% (at least 20 orders)')
    if row['reviewed'] >= 20 and row['review_score'] is not None and row['review_score'] < Decimal('3.5'):
        reasons.append('Review average <3.5 (at least 20 reviewed orders)')
    if row['previous_orders'] >= 20 and row['growth'] is not None and row['growth'] < Decimal('-.30'):
        reasons.append('GMV decline >30% (at least 20 prior eligible orders)')
    return reasons


def risk_evidence(row):
    """Expose existing rule inputs and coverage without changing trigger semantics."""
    specs = [
        ('delivery', 'Late delivery', 'late_rate', 'delivery_observed', Decimal('.20'), 'above', 'rate'),
        ('cancellation', 'Cancellation', 'cancellation_rate', 'orders', Decimal('.05'), 'above', 'rate'),
        ('reviews', 'Review average', 'review_score', 'reviewed', Decimal('3.5'), 'below', 'score'),
        ('growth', 'GMV decline', 'growth', 'previous_orders', Decimal('-.30'), 'below', 'rate'),
    ]
    evidence = []
    for key, label, value_key, sample_key, threshold, direction, unit in specs:
        value, sample = row[value_key], row[sample_key]
        available = sample >= 20 and value is not None
        triggered = available and (value > threshold if direction == 'above' else value < threshold)
        evidence.append(dict(key=key, label=label, value=value, sample=sample, minimum=20,
                             threshold=threshold, direction=direction, unit=unit,
                             available=available, triggered=bool(triggered)))
    return evidence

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

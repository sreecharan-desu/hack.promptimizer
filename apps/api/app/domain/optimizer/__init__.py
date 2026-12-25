"""Optimizer domain: cost, requirements, and quality-aware routing."""

from app.domain.optimizer.cost import CostEstimator
from app.domain.optimizer.requirements import extract_requirements
from app.domain.optimizer.routing import ModelCapabilityChecker, QualityAwareRouter

__all__ = [
    "CostEstimator",
    "ModelCapabilityChecker",
    "QualityAwareRouter",
    "extract_requirements",
]

"""
Caption Quality, Readability, and Platform Limit Evaluator
"""

from dataclasses import dataclass, asdict
from typing import Dict, Any, List, Optional


@dataclass
class EvaluationReport:
    char_count: int
    word_count: int
    hashtag_count: int
    engagement_score: int
    fits_x_limit: bool
    fits_instagram_limit: bool

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


class CaptionEvaluator:
    @staticmethod
    def evaluate_report(caption_text: str, hashtags: Optional[List[str]] = None) -> EvaluationReport:
        char_count = len(caption_text)
        word_count = len(caption_text.split())
        tag_count = len(hashtags) if hashtags else 0

        score = 85
        if 50 <= char_count <= 150:
            score += 10
        if 3 <= tag_count <= 8:
            score += 5

        return EvaluationReport(
            char_count=char_count,
            word_count=word_count,
            hashtag_count=tag_count,
            engagement_score=min(100, score),
            fits_x_limit=(char_count + tag_count * 15) <= 280,
            fits_instagram_limit=char_count <= 2200,
        )

    @classmethod
    def evaluate(cls, caption_text: str, hashtags: Optional[List[str]] = None) -> Dict[str, Any]:
        return cls.evaluate_report(caption_text, hashtags=hashtags).to_dict()

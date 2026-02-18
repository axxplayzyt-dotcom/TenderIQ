"""
AI Decision Explanation — explains why one bidder ranks higher than another.
"""


def explain_ranking(bid_a: dict, bid_b: dict) -> str:
    """
    Generate a human-readable explanation comparing two evaluated bids.

    Parameters
    ----------
    bid_a, bid_b : dict
        Each must contain: Bidder_Company, price_score, experience_score,
        reliability_score, timeline_score, total_score, rank
    """
    name_a = bid_a.get("Bidder_Company", "Bidder A")
    name_b = bid_b.get("Bidder_Company", "Bidder B")
    rank_a = bid_a.get("rank", "?")
    rank_b = bid_b.get("rank", "?")

    dimensions = [
        ("price_score",       "Price Competitiveness"),
        ("experience_score",  "Experience & Track Record"),
        ("compliance_score",  "Compliance & Certifications"),
        ("timeline_score",    "Timeline Efficiency"),
    ]

    lines = []
    lines.append(f"═══ AI Decision Explanation ═══\n")
    lines.append(f"Comparing: {name_a} (Rank #{rank_a}) vs {name_b} (Rank #{rank_b})\n")

    total_a = bid_a.get("total_score", 0)
    total_b = bid_b.get("total_score", 0)
    if total_a > total_b:
        winner, loser = name_a, name_b
    elif total_b > total_a:
        winner, loser = name_b, name_a
    else:
        lines.append(f"Both bidders have the same total score of {total_a}. They are equally ranked.\n")
        return "\n".join(lines)

    lines.append(f"Overall: {winner} ranks higher than {loser}.\n")

    # Detailed per-dimension breakdown
    advantages_winner = []
    advantages_loser = []

    lines.append("─── Score Breakdown ───")
    lines.append(f"{'Dimension':<30s} {name_a:>10s}  {name_b:>10s}  {'Δ':>8s}")
    lines.append("─" * 62)

    for key, label in dimensions:
        val_a = bid_a.get(key, 0)
        val_b = bid_b.get(key, 0)
        diff = round(val_a - val_b, 1)
        sign = "+" if diff > 0 else ""
        lines.append(f"{label:<30s} {val_a:>10.1f}  {val_b:>10.1f}  {sign}{diff:>7.1f}")
        if diff > 0:
            advantages_winner.append((label, diff)) if winner == name_a else advantages_loser.append((label, diff))
        elif diff < 0:
            advantages_loser.append((label, abs(diff))) if winner == name_a else advantages_winner.append((label, abs(diff)))

    lines.append("─" * 62)
    total_diff = round(total_a - total_b, 1)
    sign = "+" if total_diff > 0 else ""
    lines.append(f"{'Total Score':<30s} {total_a:>10.1f}  {total_b:>10.1f}  {sign}{total_diff:>7.1f}")

    # Key insights
    lines.append(f"\n─── Key Insights ───")

    if winner == name_a:
        w_advs = [(l, d) for l, d in advantages_winner if d > 0] if advantages_winner else []
        # sort by magnitude
        for label, diff in sorted(w_advs if w_advs else advantages_winner, key=lambda x: x[1], reverse=True):
            lines.append(f"  ✅ {name_a} excels in {label} (+{diff:.1f} points)")
        l_advs = [(l, d) for l, d in advantages_loser if d > 0] if advantages_loser else []
        for label, diff in sorted(l_advs if l_advs else advantages_loser, key=lambda x: x[1], reverse=True):
            lines.append(f"  ⚠️  {name_b} has an edge in {label} (+{diff:.1f} points)")
    else:
        w_advs = [(l, d) for l, d in advantages_loser if d > 0] if advantages_loser else []
        for label, diff in sorted(w_advs if w_advs else advantages_loser, key=lambda x: x[1], reverse=True):
            lines.append(f"  ✅ {name_b} excels in {label} (+{diff:.1f} points)")
        l_advs = [(l, d) for l, d in advantages_winner if d > 0] if advantages_winner else []
        for label, diff in sorted(l_advs if l_advs else advantages_winner, key=lambda x: x[1], reverse=True):
            lines.append(f"  ⚠️  {name_a} has an edge in {label} (+{diff:.1f} points)")

    lines.append(f"\n─── Recommendation ───")
    lines.append(f"  {winner} is recommended due to a stronger overall score ({max(total_a, total_b):.1f} vs {min(total_a, total_b):.1f}).")

    return "\n".join(lines)


if __name__ == "__main__":
    # Quick demo
    demo_a = {
        "Bidder_Company": "SteelPath Infrastructure",
        "rank": 1,
        "price_score": 88.5,
        "experience_score": 92.0,
        "reliability_score": 85.3,
        "timeline_score": 78.0,
        "total_score": 86.6,
    }
    demo_b = {
        "Bidder_Company": "Xenith Technologies",
        "rank": 5,
        "price_score": 72.1,
        "experience_score": 80.4,
        "reliability_score": 90.2,
        "timeline_score": 65.0,
        "total_score": 77.3,
    }
    print(explain_ranking(demo_a, demo_b))

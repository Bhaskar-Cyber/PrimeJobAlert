"""Deterministic local job recommendation engine (pure Python, no Django)."""

import re

CATEGORY_OPTIONS = (
    ("ssc", "SSC"),
    ("banking", "Banking"),
    ("railways", "Railways"),
    ("upsc", "UPSC"),
    ("defence", "Defence"),
    ("police", "Police"),
    ("psu", "PSU"),
    ("teaching", "Teaching"),
    ("insurance", "Insurance"),
    ("engineering", "Engineering"),
    ("it-computer", "IT & Computer"),
    ("postal", "Postal"),
    ("medical", "Medical"),
    ("forest", "Forest"),
    ("judiciary", "Judiciary"),
    ("research", "Research"),
    ("agriculture", "Agriculture"),
    ("apprenticeship", "Apprenticeship"),
    ("state-govt", "State Govt"),
    ("other-jobs", "Other Govt Jobs"),
)

CATEGORY_PATTERNS = {
    "ssc": re.compile(r"\b(ssc|staff selection)\b", re.I),
    "banking": re.compile(r"\b(banking|sbi|ibps|rbi|bank)\b", re.I),
    "railways": re.compile(
        r"\b(railway|railways|rpf|rrb alp|rrb ntpc|rrb je|rrb assistant|rrb junior)\b", re.I
    ),
    "state-govt": re.compile(r"\b(state-wise|state govt|dsssb|delhi|psc|state)\b", re.I),
    "upsc": re.compile(r"\b(upsc|union public service)\b", re.I),
    "defence": re.compile(
        r"\b(defence|defense|army|navy|air force|afcat|nda|cds|capf|isro)\b", re.I
    ),
    "police": re.compile(
        r"\b(police|constable|sub-inspector|havaldar|rpf|capf|ssc gd)\b", re.I
    ),
    "psu": re.compile(r"\b(psu|isro|drdo|bhel|ongc|sail|gail|iocl|niacl)\b", re.I),
    "teaching": re.compile(
        r"\b(teaching|teacher|tgt|pgt|ctet|ugc net|cbse|dsssb|kvs|nvs)\b", re.I
    ),
    "insurance": re.compile(r"\b(insurance|lic|niacl|uiic|gic|irdai)\b", re.I),
    "engineering": re.compile(
        r"\b(engineer|engineering|gate|jee|b\.e\.|b\.tech|diploma|iti|rrb je|loco pilot|scientist)\b",
        re.I,
    ),
    "it-computer": re.compile(
        r"\b(computer|electronics|software|specialist officer|it\b|cs\b)\b", re.I
    ),
    "postal": re.compile(r"\b(postal|india post|gramin dak|gds|postmaster)\b", re.I),
    "medical": re.compile(
        r"\b(medical|aiims|doctor|nurse|nursing|mbbs|health|pharma|hospital)\b", re.I
    ),
    "forest": re.compile(r"\b(forest|ifs|wildlife|ranger|environment)\b", re.I),
    "judiciary": re.compile(
        r"\b(judiciary|judicial|court|judge|advocate|legal|law)\b", re.I
    ),
    "research": re.compile(
        r"\b(research|isro|drdo|csir|barc|icmr|scientist|icrb|fellowship)\b", re.I
    ),
    "agriculture": re.compile(
        r"\b(agriculture|agri|nabard|icar|farm|rural development)\b", re.I
    ),
    "apprenticeship": re.compile(
        r"\b(apprentice|apprenticeship|act apprentice|trainee|iti)\b", re.I
    ),
}

QUALIFICATION_PATTERNS = {
    "10th": re.compile(r"\b(10th|sslc|madhyamik|matric)\b", re.I),
    "12th": re.compile(r"\b(12th|plus two|hsc|intermediate|higher secondary)\b", re.I),
    "iti-diploma": re.compile(r"\b(iti|diploma|polytechnic|apprentice)\b", re.I),
    "graduate": re.compile(
        r"\b(bachelor|graduation|graduate|degree|any discipline|any stream)\b", re.I
    ),
    "engineering": re.compile(r"\b(b\.e\.|b\.tech|engineering|engineer|gate|diploma)\b", re.I),
    "post-graduate": re.compile(
        r"\b(master|post graduate|pg\b|m\.sc|m\.a|m\.tech|mba)\b", re.I
    ),
    "teaching": re.compile(r"\b(b\.ed|d\.el\.ed|ctet|stet|tgt|pgt|teacher|teaching)\b", re.I),
}

PRIMARY_CATEGORIES = (
    "ssc",
    "banking",
    "railways",
    "upsc",
    "defence",
    "police",
    "teaching",
    "insurance",
    "postal",
)


def _job_text(job):
    return " ".join(
        str(job.get(field) or "")
        for field in ("title", "organization", "qualification", "summary", "sector", "state")
    )


def matches_category(job, category_id):
    cat = str(category_id or "").strip().lower()
    if not cat or cat == "all":
        return True
    sector = str(job.get("sector") or "").strip().lower()
    authority = str(job.get("authority") or "").strip().lower()
    if cat == "railways" and sector == "banking":
        return False
    if sector == cat or authority == cat:
        return True
    text = _job_text(job)
    if cat == "other-jobs":
        return not any(CATEGORY_PATTERNS[p].search(text) for p in PRIMARY_CATEGORIES)
    pattern = CATEGORY_PATTERNS.get(cat)
    return bool(pattern.search(text)) if pattern else True


def normalize_interests(raw_interests, fallback=""):
    if isinstance(raw_interests, str):
        items = [part.strip() for part in raw_interests.split(",")]
    elif isinstance(raw_interests, (list, tuple, set)):
        items = list(raw_interests)
    else:
        items = [fallback] if fallback else []

    cleaned = []
    for entry in items[:20]:
        slug = re.sub(r"[^a-z0-9-]", "", str(entry or "").strip().lower().replace(" ", "-"))[:40]
        if slug and slug != "all" and slug not in cleaned:
            cleaned.append(slug)
    return cleaned


def score_job_for_profile(job, profile=None):
    profile = profile or {}
    qualification = str(profile.get("qualification") or "any").strip().lower()
    location = str(profile.get("location") or "all").strip().lower()
    interests = normalize_interests(
        profile.get("job_interests") or profile.get("jobInterests"),
        profile.get("exam_interest") or profile.get("examInterest") or "",
    )
    skills = normalize_interests(profile.get("skills"))

    score = 0
    matched_reasons = []
    unknown_criteria = []
    mismatches = []

    job_qual_text = " ".join(
        str(job.get(field) or "") for field in ("qualification", "title", "summary")
    ).strip()
    if qualification in ("", "any", "all"):
        score += 15
        unknown_criteria.append("Candidate qualification not specified")
    elif not job_qual_text:
        score += 10
        unknown_criteria.append("Job qualification text missing")
    else:
        pattern = QUALIFICATION_PATTERNS.get(qualification)
        if pattern and pattern.search(job_qual_text):
            score += 35
            matched_reasons.append(f"Qualification matches ({qualification})")
        else:
            mismatches.append(f"Requires verifying qualification ({qualification})")

    if not interests:
        score += 15
        unknown_criteria.append("Exam category preferences not specified")
    else:
        matched_cats = [cat for cat in interests if matches_category(job, cat)]
        if matched_cats:
            score += 35
            matched_reasons.append(f"Matches preferred sector: {', '.join(matched_cats)}")
        else:
            mismatches.append("Outside selected exam categories")

    job_state = str(job.get("state") or "").strip().lower()
    if location in ("", "all"):
        score += 12
        unknown_criteria.append("Preferred state/location not specified")
    elif not job_state:
        score += 20
        matched_reasons.append("All-India / Central Government recruitment")
    elif job_state == location:
        score += 20
        matched_reasons.append(f"State match ({location})")
    else:
        mismatches.append(f"Posted for state '{job_state}' instead of '{location}'")

    if not skills:
        unknown_criteria.append("Candidate skills not provided")
    else:
        haystack = _job_text(job).lower()
        hits = [skill for skill in skills if skill.replace("-", " ") in haystack]
        if hits:
            bonus = min(10, 5 * len(hits))
            score += bonus
            matched_reasons.append(f"Keyword match: {', '.join(hits)}")

    bounded_score = max(0, min(100, int(score)))
    if bounded_score >= 80:
        tier = "strong"
    elif bounded_score >= 55:
        tier = "good"
    elif bounded_score >= 30:
        tier = "partial"
    else:
        tier = "low"

    return {
        "score": bounded_score,
        "tier": tier,
        "matchedReasons": matched_reasons,
        "unknownCriteria": unknown_criteria,
        "mismatches": mismatches,
    }


def recommend_jobs(jobs, profile=None, limit=20, min_score=0):
    ranked = []
    for job in jobs or []:
        explanation = score_job_for_profile(job, profile)
        if explanation["score"] < min_score:
            continue
        ranked.append(
            {
                "job": job,
                "matchScore": explanation["score"],
                "matchTier": explanation["tier"],
                "matchedReasons": explanation["matchedReasons"],
                "unknownCriteria": explanation["unknownCriteria"],
                "mismatches": explanation["mismatches"],
            }
        )

    ranked.sort(
        key=lambda item: (
            -item["matchScore"],
            str(item["job"].get("postedAt") or item["job"].get("created_at") or ""),
            str(item["job"].get("title") or "").lower(),
        )
    )
    safe_limit = max(1, min(int(limit), 100))
    return ranked[:safe_limit]


def summarize_categories(jobs):
    counts = {slug: 0 for slug, _ in CATEGORY_OPTIONS}
    for job in jobs or []:
        sector = str(job.get("sector") or "").strip().lower()
        if sector in counts:
            counts[sector] += 1
        else:
            counts["other-jobs"] += 1
    return [
        {"id": slug, "label": label, "count": counts[slug]}
        for slug, label in CATEGORY_OPTIONS
    ]

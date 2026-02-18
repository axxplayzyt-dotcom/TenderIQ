"""
Generate 200 realistic synthetic tender bid samples with evaluation scores.
Run: python generate_dataset.py
"""

import json
import random
import os
from datetime import datetime, timedelta

random.seed(42)

# ── Constants ────────────────────────────────────────────────────────────────
COMPANIES = [
    "SteelPath Infrastructure", "JetStream Engineering", "Xenith Technologies",
    "Evergreen Solutions Inc.", "TechVista Solutions Pvt. Ltd.", "RapidCore Engineering",
    "WestBridge Constructions", "BrightEdge Solutions", "CrestWave Technologies",
    "BluePeak Infra Pvt. Ltd.", "ZenithWorks Ltd.", "CoreAxis Engineering",
    "Horizon Builders Pvt. Ltd.", "Apex Engineering Ltd.", "NexGen Infra Solutions",
    "OmniTech Services", "AceTrack Builders", "Vertex Engineering Co.",
    "QuantumBuild Systems", "GlobalTech Enterprises", "Yellowstone Infrastructure",
    "Pinnacle Contractors Ltd.", "SilverLine Projects", "IronClad Engineering",
    "PrimeBuild Solutions"
]

SECTORS = [
    "Infrastructure", "Construction", "IT & Software", "Energy & Power",
    "Transportation", "Water & Sanitation", "Environmental Services",
    "Defense", "Education", "Telecommunications", "Mining",
    "Urban Development", "Agriculture", "Public Safety", "Healthcare"
]

ISSUING_ORGS = [
    "National Highway Authority", "Public Works Department", "Smart City Mission",
    "Railway Board", "Metro Rail Corporation", "State Housing Board",
    "Digital India Programme", "Power Grid Corporation", "Municipal Corporation",
    "Renewable Energy Corporation", "Border Roads Organization",
    "Department of Education", "Defense Procurement Agency",
    "Water Resources Department", "Industrial Development Authority", "Port Authority"
]

LOCATIONS = [
    "Mumbai, Maharashtra", "Delhi NCR", "Bengaluru, Karnataka",
    "Hyderabad, Telangana", "Chennai, Tamil Nadu", "Pune, Maharashtra",
    "Kolkata, West Bengal", "Ahmedabad, Gujarat", "Jaipur, Rajasthan",
    "Lucknow, Uttar Pradesh", "Chandigarh, Punjab", "Bhubaneswar, Odisha",
    "Shimla, Himachal Pradesh", "Dehradun, Uttarakhand", "Guwahati, Assam",
    "Raipur, Chhattisgarh", "Thiruvananthapuram, Kerala"
]

BID_TYPES = [
    "Open", "Limited", "Single-Stage Two-Envelope",
    "Two-Stage", "e-Procurement"
]

COMPLIANCE_STATUSES = ["Fully Compliant", "Substantially Compliant", "Non-Compliant"]

CERTIFICATIONS_POOL = [
    "ISO 9001:2015", "ISO 14001:2015", "ISO 45001:2018",
    "CMMI Level 3", "CMMI Level 5", "BIS Certification",
    "NABCB Accreditation", "Green Building Certification",
    "CE Marking", "OHSAS 18001", "SA 8000",
    "PMP Certified Team", "Six Sigma Certified"
]

TENDER_TITLES_BY_SECTOR = {
    "Infrastructure": [
        "Flyover Construction at {loc} Junction",
        "Rural Road Development Phase {n}",
        "Bridge Construction over River {n}",
        "Highway Expansion Project NH-{n}"
    ],
    "Construction": [
        "Residential Housing Project (Block {n})",
        "Sports Stadium Renovation Phase {n}",
        "Commercial Complex Development Lot {n}",
        "Government Office Building Phase {n}"
    ],
    "IT & Software": [
        "Enterprise ERP System Implementation Phase {n}",
        "Smart City IoT Platform Development",
        "Data Center Infrastructure Upgrade Lot {n}",
        "Cybersecurity Operations Center Setup"
    ],
    "Energy & Power": [
        "Solar Farm Installation Phase {n}",
        "Wind Farm Development Phase {n}",
        "Transmission Line Construction ({n}kV)",
        "Power Substation Upgrade Lot {n}"
    ],
    "Transportation": [
        "Airport Terminal Expansion Phase {n}",
        "Bus Rapid Transit System Corridor {n}",
        "Cargo Terminal Development Lot {n}",
        "Metro Line Extension Phase {n}"
    ],
    "Water & Sanitation": [
        "Sewage Treatment Plant Upgrade Lot {n}",
        "Rainwater Harvesting System Phase {n}",
        "Water Pipeline Network Phase {n}",
        "Desalination Plant Construction Phase {n}"
    ],
    "Environmental Services": [
        "Solid Waste Processing Plant Phase {n}",
        "Industrial Effluent Treatment Plant Lot {n}",
        "Air Quality Monitoring Setup Lot {n}",
        "Eco-Park Development Phase {n}"
    ],
    "Defense": [
        "Naval Dockyard Maintenance Contract Phase {n}",
        "Military Cantonment Expansion Phase {n}",
        "Border Surveillance System Upgrade Lot {n}"
    ],
    "Education": [
        "University Campus Expansion Phase {n}",
        "Laboratory Equipment Supply Package {n}",
        "Digital Classroom Infrastructure Lot {n}"
    ],
    "Telecommunications": [
        "Rural Broadband Connectivity Package {n}",
        "5G Tower Installation Phase {n}",
        "Fiber Optic Network Expansion Lot {n}"
    ],
    "Mining": [
        "Mineral Processing Facility Construction Phase {n}",
        "Quarry Rehabilitation Project Phase {n}",
        "Mining Equipment Procurement Lot {n}"
    ],
    "Urban Development": [
        "Pedestrian Walkway Construction Lot {n}",
        "Smart Street Lighting Project Phase {n}",
        "Public Park Beautification Phase {n}"
    ],
    "Agriculture": [
        "Cold Storage Facility Construction Lot {n}",
        "Irrigation Canal Modernization Phase {n}",
        "Agri-Market Infrastructure Upgrade Phase {n}"
    ],
    "Public Safety": [
        "Fire Station Construction Package {n}",
        "Emergency Response Center Setup Phase {n}",
        "CCTV Surveillance Network Lot {n}"
    ],
    "Healthcare": [
        "District Hospital Expansion Phase {n}",
        "Medical Equipment Procurement Lot {n}",
        "Primary Health Center Construction Phase {n}"
    ],
}


def generate_tender_title(sector: str) -> str:
    templates = TENDER_TITLES_BY_SECTOR.get(sector, ["General Project Phase {n}"])
    template = random.choice(templates)
    return template.format(n=random.randint(1, 500), loc=random.choice(["North", "South", "East", "West", "Central"]))


def random_date(start_year=2025, end_year=2026):
    start = datetime(start_year, 1, 1)
    end   = datetime(end_year, 6, 30)
    delta = (end - start).days
    return start + timedelta(days=random.randint(0, delta))


def compute_scores(bid):
    """Compute the five target scores based on bid features."""
    # ── Price Score (0-100) ──
    # Lower deviation from estimate = better. Negative deviation (under-bid) is good up to a point.
    dev = bid["Bid_Deviation_Percent"]
    if dev <= 0:
        price_score = min(100, 85 + abs(dev) * 1.2)  # under-bidding is good
    else:
        price_score = max(0, 90 - dev * 4.5)          # over-bidding penalised
    price_score = round(min(100, max(0, price_score + random.uniform(-5, 5))), 1)  # type: ignore

    # ── Experience Score (0-100) ──
    yoe = bid["Years_of_Experience"]
    past = bid["Past_Projects_Count"]
    experience_score = min(100, yoe * 2.8 + past * 1.5 + random.uniform(-5, 5))
    experience_score = round(max(0, experience_score), 1)  # type: ignore

    # ── Reliability Score (0-100) ──
    cert_count = len(bid["Certifications"])
    compliance_bonus = {"Fully Compliant": 25, "Substantially Compliant": 12, "Non-Compliant": 0}
    # Reliability Calc
    raw_rel = cert_count * 8 + compliance_bonus.get(bid["Compliance_Status"], 0) + past * 0.8 + random.uniform(-5, 5)
    reliability_score = min(100, raw_rel)  # type: ignore
    reliability_score = round(max(0, reliability_score), 1)  # type: ignore

    # ── Timeline Score (0-100) ──
    # Shorter durations relative to project value => better
    duration = bid["Project_Duration_Months"]
    if duration <= 6:
        timeline_score = 95
    elif duration <= 12:
        timeline_score = 85
    elif duration <= 24:
        timeline_score = 72
    elif duration <= 36:
        timeline_score = 60
    else:
        timeline_score = 45
    timeline_score = round(min(100, max(0, timeline_score + random.uniform(-8, 8))), 1)  # type: ignore

    # ── Total Score (weighted average) ──
    # Total Score Calc
    raw_total = (price_score * 0.30 + experience_score * 0.25 + reliability_score * 0.25 + timeline_score * 0.20)
    total_score = round(raw_total, 1)  # type: ignore

    return {
        "price_score": price_score,
        "experience_score": experience_score,
        "reliability_score": reliability_score,
        "timeline_score": timeline_score,
        "total_score": total_score,
    }


def generate_sample(idx: int) -> dict:
    sector = random.choice(SECTORS)
    company = random.choice(COMPANIES)
    location = random.choice(LOCATIONS)
    estimated_value = round(random.uniform(1000, 400000), 2)  # type: ignore
    deviation = round(random.uniform(-15, 20), 2)  # type: ignore
    bid_amount = round(estimated_value * (1 + deviation / 100), 2)  # type: ignore
    emd = round(estimated_value * random.uniform(0.005, 0.03), 2)
    pub_date = random_date()
    sub_deadline = pub_date + timedelta(days=random.randint(20, 60))
    eval_date = sub_deadline + timedelta(days=random.randint(10, 45))
    duration_months = random.choice([6, 9, 12, 18, 24, 30, 36, 48])
    years_exp = random.randint(2, 35)
    past_projects = random.randint(1, 50)
    num_certs = random.randint(0, 6)
    certifications = random.sample(CERTIFICATIONS_POOL, min(num_certs, len(CERTIFICATIONS_POOL)))
    compliance = random.choices(
        COMPLIANCE_STATUSES,
        weights=[50, 35, 15],
        k=1
    )[0]

    ref_prefix = random.choice(["REF/NIT", "REF/RFP", "REF/RFQ", "REF/EOI"])
    sector_code = sector[:3].upper()  # type: ignore
    ref_number = random.randint(1000, 9999)

    tech_score = round(random.uniform(40, 99), 1)  # type: ignore
    fin_score  = round(random.uniform(40, 99), 1)  # type: ignore
    tech_wt, fin_wt = 60, 40
    composite  = round(tech_score * tech_wt / 100 + fin_score * fin_wt / 100, 1)

    if compliance == "Non-Compliant":
        bid_status = "Disqualified"
    elif composite >= 85:
        bid_status = random.choices(["Awarded", "Shortlisted"], weights=[70, 30], k=1)[0]
    elif composite >= 70:
        bid_status = random.choices(["Shortlisted", "Under Evaluation", "Rejected"], weights=[40, 30, 30], k=1)[0]
    else:
        bid_status = random.choices(["Rejected", "Under Evaluation"], weights=[70, 30], k=1)[0]

    bid = {
        "Bid_ID": f"TND-2025-{idx+1:04d}",
        "Tender_Reference": f"{ref_prefix}/{sector_code}/{ref_number}/2025",
        "Tender_Title": generate_tender_title(sector),
        "Sector": sector,
        "Issuing_Organization": random.choice(ISSUING_ORGS),
        "Bidder_Company": company,
        "Location": location,
        "Bid_Type": random.choice(BID_TYPES),
        "Estimated_Value_Lakhs": estimated_value,
        "Bid_Amount_Lakhs": bid_amount,
        "Bid_Deviation_Percent": deviation,
        "EMD_Amount_Lakhs": emd,
        "Currency": "INR",
        "Published_Date": pub_date.strftime("%Y-%m-%d"),
        "Submission_Deadline": sub_deadline.strftime("%Y-%m-%d"),
        "Evaluation_Date": eval_date.strftime("%Y-%m-%d"),
        "Project_Duration_Months": duration_months,
        "Years_of_Experience": years_exp,
        "Past_Projects_Count": past_projects,
        "Certifications": certifications,
        "Technical_Score": tech_score,
        "Financial_Score": fin_score,
        "Technical_Weight_Percent": tech_wt,
        "Financial_Weight_Percent": fin_wt,
        "Composite_Score": composite,
        "Compliance_Status": compliance,
        "Bid_Status": bid_status,
    }

    # Compute target labels
    scores = compute_scores(bid)
    bid.update(scores)

    return bid


def main():
    samples = [generate_sample(i) for i in range(200)]

    # Assign ranks based on total_score (highest = rank 1)
    samples.sort(key=lambda x: x["total_score"], reverse=True)
    for rank, sample in enumerate(samples, start=1):
        sample["Rank"] = rank

    # Restore original order by Bid_ID
    samples.sort(key=lambda x: x["Bid_ID"])

    os.makedirs("dataset", exist_ok=True)
    output_path = os.path.join("dataset", "dataset.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(samples, f, indent=2, ensure_ascii=False)

    print(f"[OK] Generated {len(samples)} tender bid samples -> {output_path}")
    print(f"     Fields per sample: {len(samples[0])}")
    print(f"     Sample keys: {list(samples[0].keys())}")


if __name__ == "__main__":
    main()

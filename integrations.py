import random
import time
from datetime import datetime

class IntegrationAdapter:
    """Base class for enterprise integrations."""
    def __init__(self, name, status="disconnected"):
        self.name = name
        self.status = status
        self.last_sync = None  # type: datetime | None

    def connect(self, credentials):
        """Simulate connection handshake."""
        time.sleep(1)  # Network latency
        if credentials.get("api_key"):
            self.status = "connected"
            self.last_sync = datetime.now()
            return True
        return False

    def sync(self):
        """Simulate data sync."""
        if self.status != "connected":
            return {"error": "Not connected"}
        self.last_sync = datetime.now()
        return {"status": "success", "items_synced": random.randint(1, 100)}


class OdishaETenderAdapter(IntegrationAdapter):
    def fetch_tenders(self):
        """Mock fetching live tenders from Odisha portal."""
        if self.status != "connected":
            return []
        
        # Simulate data from https://tendersodisha.gov.in
        return [
            {"id": "OD-2024-892", "title": "Road Construction in Bhubaneswar", "value_lakhs": 450},
            {"id": "OD-2024-911", "title": "Supply of Medical Equipment to SCB", "value_lakhs": 120},
        ]

class DigiLockerAdapter(IntegrationAdapter):
    def verify_document(self, doc_id, doc_type):
        """Mock KYC verification via DigiLocker API."""
        if self.status != "connected":
            return {"verified": False, "reason": "Service unreachable"}
        
        # Simulate verification
        return {
            "verified": True,
            "timestamp": datetime.now().isoformat(),
            "issuer": "Income Tax Department" if doc_type == "PAN" else "GST Network"
        }

class ERPAdapter(IntegrationAdapter):
    def push_po(self, tender_data):
        """Mock pushing a Purchase Order to SAP/Oracle."""
        if self.status != "connected":
            return {"error": "ERP Offline"}
        
        return {
            "po_number": f"PO-{random.randint(10000, 99999)}",
            "system": "SAP S/4HANA",
            "status": "Created"
        }

class GSTNAdapter(IntegrationAdapter):
    def lookup(self, gstin):
        """Mock GSTIN lookup."""
        if self.status != "connected":
            return {"error": "GSTN API Disconnected"}
        
        # Mock data based on GSTIN format
        return {
            "gstin": gstin,
            "legal_name": "ACME INFRASTRUCTURE LTD",
            "status": "Active",
            "file_status": "Filed up to date",
            "taxpayer_type": "Regular",
            "center": "Jurisdiction A",
            "state_code": gstin[:2]
        }

class MCAAdapter(IntegrationAdapter):
    def lookup(self, cin):
        """Mock CIN lookup."""
        if self.status != "connected":
            return {"error": "MCA API Disconnected"}
        
        return {
            "cin": cin,
            "company_name": "ACME INFRASTRUCTURE LTD",
            "roc": "RoC-Delhi",
            "registration_number": cin[-6:],
            "category": "Company limited by Shares",
            "class": "Public",
            "status": "Active"
        }

# Singleton instances
odisha_etender = OdishaETenderAdapter("Odisha e-Tender", status="connected")
digilocker = DigiLockerAdapter("DigiLocker", status="connected")
sap_erp = ERPAdapter("SAP ERP", status="disconnected")
gstn = GSTNAdapter("GST Network (GSTN)", status="connected")
mca = MCAAdapter("MCA 21 (CIN Lookup)", status="connected")

def get_all_status():
    """Return status of all integrations."""
    return [
        {
            "id": "odisha-etender",
            "name": odisha_etender.name,
            "status": odisha_etender.status,
            "last_sync": odisha_etender.last_sync.isoformat() if odisha_etender.last_sync else "10 mins ago"
        },
        {
            "id": "digilocker",
            "name": digilocker.name,
            "status": digilocker.status,
            "last_sync": digilocker.last_sync.isoformat() if digilocker.last_sync else "Verified 5 docs today"
        },
        {
            "id": "gstn",
            "name": gstn.name,
            "status": gstn.status,
            "last_sync": "Live"
        },
        {
            "id": "mca",
            "name": mca.name,
            "status": mca.status,
            "last_sync": "Live"
        },
        {
            "id": "sap-erp",
            "name": sap_erp.name,
            "status": sap_erp.status,
            "last_sync": "Never"
        }
    ]

def lookup_gstin(gstin: str):
    return gstn.lookup(gstin)

def lookup_cin(cin: str):
    return mca.lookup(cin)

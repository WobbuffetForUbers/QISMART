from pydantic import BaseModel
from typing import List, Optional, Any

class IshikawaCause(BaseModel):
    category: str # Staff, Equipment, Environment, Protocol
    causes: List[str]

class FiveWhys(BaseModel):
    whys: List[str]
    hows: List[str]
    how_much: str

class FMEAItem(BaseModel):
    process_step: str
    failure_mode: str
    potential_effects: str
    severity: int # 1-10
    occurrence: int # 1-10
    detection: int # 1-10
    rpn: int # Risk Priority Number

class ParetoItem(BaseModel):
    category: str
    frequency: int
    percentage: float

class FTAItem(BaseModel):
    label: str
    children: Optional[List['FTAItem']] = None

class AnalysisData(BaseModel):
    type: str = "ishikawa" # Default to ishikawa
    ishikawa: List[IshikawaCause] = []
    five_whys: Optional[FiveWhys] = None
    fmea: Optional[List[FMEAItem]] = None
    pareto: Optional[List[ParetoItem]] = None
    fta: Optional[FTAItem] = None

class GapAnalysis(BaseModel):
    target: str
    actual: str
    gap: str

class Countermeasure(BaseModel):
    action: str
    smart_metric: str
    maturity: int = 0

class SustainActivity(BaseModel):
    activity: str
    owner: str
    method_frequency: str
    report_to: str

class A3Response(BaseModel):
    problem_statement: str
    background: str
    target_state: str
    current_state: GapAnalysis
    analysis: AnalysisData
    countermeasures: List[Countermeasure]
    sustain_plan: List[SustainActivity]

class GenerateA3Request(BaseModel):
    notes: str

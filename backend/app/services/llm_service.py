import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from app.models import A3Response, IshikawaCause, Countermeasure, SustainActivity, GapAnalysis, AnalysisData, FiveWhys, FMEAItem, ParetoItem, FTAItem

# Load environment variables
load_dotenv()

# Configure the Gemini API
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

class LLMService:
    @staticmethod
    def generate_a3(notes: str) -> A3Response:
        """
        Calls the Gemini API to generate a structured A3 report based on
        the clinical notes and the QI knowledge base.
        """
        # Load the knowledge base for system instructions
        kb_path = os.path.join(os.path.dirname(__file__), "../../../qi_knowledge_base.md")
        with open(kb_path, "r") as f:
            qi_knowledge_base = f.read()

        # Define the system prompt with strict JSON output requirement
        system_instruction = f"""
        You are an expert Clinical Quality Improvement specialist.
        Using the following QI Knowledge Base, process the physician's clinical notes into a structured A3 report.
        
        {qi_knowledge_base}

        CRITICAL: You MUST respond ONLY with a valid JSON object matching this schema:
        {{
            "problem_statement": "Concise (1-2 sentence) description of the problem.",
            "background": "Brief explanation of the context.",
            "target_state": "Clear SMART goal.",
            "current_state": {{
                "target": "Target performance.",
                "actual": "Current performance.",
                "gap": "The difference between target and actual."
            }},
            "analysis": {{
                "type": "ishikawa",  // One of: ishikawa, five_whys, fmea, pareto, fta
                "ishikawa": [{{ "category": "Staff", "causes": ["..."] }}],
                "five_whys": {{ "whys": ["..."], "hows": ["..."], "how_much": "..." }},
                "fmea": [{{ "process_step": "...", "failure_mode": "...", "potential_effects": "...", "severity": 1, "occurrence": 1, "detection": 1, "rpn": 1 }}],
                "pareto": [{{ "category": "...", "frequency": 1, "percentage": 1.0 }}],
                "fta": {{ "label": "Top event", "children": [{{ "label": "Lower event", "children": [] }}] }}
            }},
            "countermeasures": [
                {{
                    "action": "Description of the specific action.",
                    "smart_metric": "A SMART success metric.",
                    "maturity": 0
                }}
            ],
            "sustain_plan": [
                {{
                    "activity": "Sustainability activity.",
                    "owner": "Who is responsible.",
                    "method_frequency": "How/How often.",
                    "report_to": "To whom results are reported."
                }}
            ]
        }}

        Choose the most appropriate analysis method (type) for the problem provided, or provide all of them if possible. 
        However, only the data for the most relevant analysis type will be fully populated.
        """

        # Using gemini-3.1-flash-lite-preview for state-of-the-art speed and extraction performance
        model = genai.GenerativeModel(
            model_name="gemini-3.1-flash-lite-preview",
            system_instruction=system_instruction
        )

        response = model.generate_content(
            f"Please generate an A3 report based on these notes:\n\n{notes}",
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json",
            )
        )

        try:
            # Parse the JSON response
            a3_json = json.loads(response.text)
            
            # Helper to parse FTAItem recursively
            def parse_fta(fta_data):
                if not fta_data: return None
                return FTAItem(
                    label=fta_data.get("label", "N/A"),
                    children=[parse_fta(child) for child in fta_data.get("children", [])] if fta_data.get("children") else None
                )

            # Map the parsed JSON to our A3Response model
            return A3Response(
                problem_statement=a3_json.get("problem_statement", "No problem statement provided."),
                background=a3_json.get("background", "No background provided."),
                target_state=a3_json.get("target_state", "No target state provided."),
                current_state=GapAnalysis(**a3_json.get("current_state", {"target": "N/A", "actual": "N/A", "gap": "N/A"})),
                analysis=AnalysisData(
                    type=a3_json.get("analysis", {}).get("type", "ishikawa"),
                    ishikawa=[IshikawaCause(**rc) for rc in a3_json.get("analysis", {}).get("ishikawa", [])],
                    five_whys=FiveWhys(**a3_json.get("analysis", {}).get("five_whys")) if a3_json.get("analysis", {}).get("five_whys") else None,
                    fmea=[FMEAItem(**item) for item in a3_json.get("analysis", {}).get("fmea", [])] if a3_json.get("analysis", {}).get("fmea") else None,
                    pareto=[ParetoItem(**item) for item in a3_json.get("analysis", {}).get("pareto", [])] if a3_json.get("analysis", {}).get("pareto") else None,
                    fta=parse_fta(a3_json.get("analysis", {}).get("fta"))
                ),
                countermeasures=[
                    Countermeasure(
                        action=cm.get("action"), 
                        smart_metric=cm.get("smart_metric"),
                        maturity=cm.get("maturity", 0)
                    )
                    for cm in a3_json.get("countermeasures", [])
                ],
                sustain_plan=[
                    SustainActivity(
                        activity=sa.get("activity"),
                        owner=sa.get("owner"),
                        method_frequency=sa.get("method_frequency"),
                        report_to=sa.get("report_to")
                    )
                    for sa in a3_json.get("sustain_plan", [])
                ]
            )
        except Exception as e:
            # Fallback or error handling
            print(f"Error parsing Gemini response: {e}")
            raise Exception("The LLM failed to produce a valid A3 JSON structure. Please try again.")

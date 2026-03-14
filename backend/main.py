from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.models import GenerateA3Request, A3Response
from app.services.llm_service import LLMService

app = FastAPI(title="Stateless Clinical A3 Generator API")

# Configure CORS for standard HTTPS requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

@app.post("/api/generate-a3", response_model=A3Response)
async def generate_a3(request: GenerateA3Request):
    if not request.notes.strip():
        raise HTTPException(status_code=400, detail="Notes cannot be empty.")
    
    try:
        # Pass the notes to our LLM service stub
        result = LLMService.generate_a3(request.notes)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

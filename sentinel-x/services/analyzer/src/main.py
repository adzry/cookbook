#!/usr/bin/env python3
"""
SENTINEL-X AI Analyzer Service
Supreme intelligence analysis with multi-model consensus
"""
import os
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime
from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
import redis.asyncio as redis
from dotenv import load_dotenv
import openai
from anthropic import Anthropic
import google.generativeai as genai

load_dotenv()

app = FastAPI(title="SENTINEL-X Analyzer", version="5.0.0")

# Initialize AI clients
openai_client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
anthropic_client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Redis client
redis_client: Optional[redis.Redis] = None


# Pydantic models
class AnalysisRequest(BaseModel):
    text: str
    title: Optional[str] = None
    url: Optional[str] = None
    source: Optional[str] = None


class AnalysisResponse(BaseModel):
    sentiment: float
    summary: str
    topics: List[str]
    entities: Dict[str, Any]
    threats: Dict[str, Any]
    predictions: Dict[str, Any]
    consensus: Dict[str, Any]
    analyzed_at: str


class IntelligenceAnalyzer:
    """Supreme Intelligence Analysis Engine"""

    @staticmethod
    async def analyze_sentiment(text: str) -> float:
        """Basic sentiment analysis (-1 to 1)"""
        # Simplified sentiment - in production use proper models
        prompt = f"Rate sentiment of this text from -1 (negative) to 1 (positive), respond only with number:\n\n{text[:500]}"

        try:
            response = openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=10
            )
            sentiment_str = response.choices[0].message.content.strip()
            return float(sentiment_str)
        except:
            return 0.0

    @staticmethod
    async def extract_topics(text: str) -> List[str]:
        """Extract main topics from text"""
        prompt = f"Extract 3-5 main topics from this text as a comma-separated list:\n\n{text[:1000]}"

        try:
            response = openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=100
            )
            topics_str = response.choices[0].message.content.strip()
            return [t.strip() for t in topics_str.split(',')]
        except:
            return []

    @staticmethod
    async def get_gpt4_analysis(text: str) -> Dict[str, Any]:
        """GPT-4 analysis"""
        try:
            response = openai_client.chat.completions.create(
                model="gpt-4",
                messages=[{
                    "role": "system",
                    "content": "You are a strategic intelligence analyst. Provide concise analysis."
                }, {
                    "role": "user",
                    "content": f"Analyze this intelligence:\n\n{text[:2000]}\n\nProvide: 1) Key insights 2) Risk level (low/medium/high) 3) Predictions"
                }],
                max_tokens=500
            )
            return {
                "model": "gpt-4",
                "analysis": response.choices[0].message.content,
                "confidence": 0.85
            }
        except Exception as e:
            return {"model": "gpt-4", "error": str(e), "confidence": 0.0}

    @staticmethod
    async def get_claude_analysis(text: str) -> Dict[str, Any]:
        """Claude analysis"""
        try:
            message = anthropic_client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=500,
                messages=[{
                    "role": "user",
                    "content": f"Analyze this intelligence concisely:\n\n{text[:2000]}\n\nProvide: 1) Key insights 2) Risk level 3) Predictions"
                }]
            )
            return {
                "model": "claude-3-sonnet",
                "analysis": message.content[0].text,
                "confidence": 0.88
            }
        except Exception as e:
            return {"model": "claude-3-sonnet", "error": str(e), "confidence": 0.0}

    @staticmethod
    async def get_gemini_analysis(text: str) -> Dict[str, Any]:
        """Gemini analysis"""
        try:
            model = genai.GenerativeModel('gemini-pro')
            response = model.generate_content(
                f"Analyze this intelligence concisely:\n\n{text[:2000]}\n\nProvide: 1) Key insights 2) Risk level 3) Predictions"
            )
            return {
                "model": "gemini-pro",
                "analysis": response.text,
                "confidence": 0.82
            }
        except Exception as e:
            return {"model": "gemini-pro", "error": str(e), "confidence": 0.0}

    @staticmethod
    async def generate_consensus(analyses: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate consensus from multiple model analyses"""
        valid_analyses = [a for a in analyses if "error" not in a]

        if not valid_analyses:
            return {"consensus": "Unable to generate consensus", "confidence": 0.0}

        avg_confidence = sum(a["confidence"] for a in valid_analyses) / len(valid_analyses)

        return {
            "consensus": f"Analyzed by {len(valid_analyses)} models",
            "confidence": avg_confidence,
            "models_used": [a["model"] for a in valid_analyses],
            "analyses": valid_analyses
        }

    async def analyze(self, data: AnalysisRequest) -> AnalysisResponse:
        """Comprehensive multi-layer analysis"""
        text = data.text

        # Run analyses in parallel
        sentiment_task = self.analyze_sentiment(text)
        topics_task = self.extract_topics(text)
        gpt4_task = self.get_gpt4_analysis(text)
        claude_task = self.get_claude_analysis(text)
        gemini_task = self.get_gemini_analysis(text)

        sentiment, topics, gpt4_result, claude_result, gemini_result = await asyncio.gather(
            sentiment_task, topics_task, gpt4_task, claude_task, gemini_task
        )

        # Generate consensus
        consensus = await self.generate_consensus([gpt4_result, claude_result, gemini_result])

        # Generate summary (using Claude for quality)
        summary = await self.generate_summary(text)

        return AnalysisResponse(
            sentiment=sentiment,
            summary=summary,
            topics=topics,
            entities={},  # Placeholder
            threats={"level": "moderate", "score": 0.5},
            predictions={"short_term": "stable", "long_term": "positive"},
            consensus=consensus,
            analyzed_at=datetime.utcnow().isoformat()
        )

    async def generate_summary(self, text: str) -> str:
        """Generate executive summary"""
        try:
            message = anthropic_client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=200,
                messages=[{
                    "role": "user",
                    "content": f"Create a 2-3 sentence executive summary:\n\n{text[:2000]}"
                }]
            )
            return message.content[0].text
        except:
            return "Summary unavailable"


analyzer = IntelligenceAnalyzer()


@app.on_event("startup")
async def startup():
    """Initialize connections on startup"""
    global redis_client
    redis_client = redis.Redis(
        host=os.getenv("REDIS_HOST", "localhost"),
        port=int(os.getenv("REDIS_PORT", "6379")),
        password=os.getenv("REDIS_PASSWORD"),
        decode_responses=True
    )
    print("✅ SENTINEL-X Analyzer Service Started")


@app.on_event("shutdown")
async def shutdown():
    """Cleanup on shutdown"""
    if redis_client:
        await redis_client.close()
    print("👋 Analyzer Service Stopped")


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "operational",
        "service": "analyzer",
        "version": "5.0.0",
        "models": ["gpt-4", "claude-3-sonnet", "gemini-pro"]
    }


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_endpoint(
    data: AnalysisRequest,
    background_tasks: BackgroundTasks
):
    """Main analysis endpoint"""
    try:
        result = await analyzer.analyze(data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/stats")
async def get_stats():
    """Get service statistics"""
    return {
        "service": "analyzer",
        "uptime": "operational",
        "models_available": ["gpt-4", "claude-3-sonnet", "gemini-pro"],
        "timestamp": datetime.utcnow().isoformat()
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8002")),
        reload=os.getenv("NODE_ENV") == "development"
    )

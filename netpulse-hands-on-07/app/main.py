from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.db.database import Base,engine
from app.db import models
from app.routes.devices import router as devices
from app.routes.analytics import router as analytics
@asynccontextmanager
async def lifespan(app):Base.metadata.create_all(engine);yield
from uuid import uuid4
import re

app=FastAPI(title='NetPulse Analytics',lifespan=lifespan)

@app.middleware('http')
async def request_id(request, call_next):
    supplied=request.headers.get('X-Request-ID','')
    request_id=supplied if re.fullmatch(r'[A-Za-z0-9_-]{1,64}',supplied) else uuid4().hex
    response=await call_next(request)
    response.headers['X-Request-ID']=request_id
    return response

app.include_router(devices)
app.include_router(analytics)
app.include_router(devices,prefix='/api')
app.include_router(analytics,prefix='/api')

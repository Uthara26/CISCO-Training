import structlog
SENSITIVE=("password","token","secret","authorization","api_key")
def redact(_,__,event_dict):
    for k in list(event_dict):
        if any(x in k.lower() for x in SENSITIVE): event_dict[k]="[REDACTED]"
    return event_dict
def configure_logging():
    structlog.configure(processors=[redact,structlog.processors.TimeStamper(fmt="iso"),structlog.processors.JSONRenderer()],logger_factory=structlog.PrintLoggerFactory())

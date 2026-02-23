"""Export Service for Discussion Data.

This module provides the ExportService class which handles the formatting of
discussions into Markdown and HTML formats.
"""

from typing import Optional
from datetime import datetime
import models as schemas

class ExportService:
    """Provides static methods to export discussions in various formats."""
    @staticmethod
    def to_markdown(discussion: schemas.Discussion, summary: Optional[str] = None) -> str:
        md = []
        md.append(f"# Débat IA : {discussion.title}")
        md.append(f"\n**Date** : {discussion.created_at.strftime('%Y-%m-%d %H:%M')}")
        md.append(f"\n**Question Initiale** : {discussion.primer}")
        
        md.append("\n## Participants")
        for p in discussion.personas:
            config = p.llm_config
            md.append(f"- **{p.name}** ({p.role})")
            if config:
                md.append(f"  - Modèle : `{config.model_name}` ({config.provider})")
        
        md.append("\n---\n")
        md.append("## Transcription du Débat")
        
        for msg in discussion.messages:
            persona = next((p for p in discussion.personas if p.id == msg.persona_id), None)
            name = persona.name if persona else msg.role.capitalize()
            
            md.append(f"\n### {name}")
            md.append(f"*{msg.timestamp.strftime('%H:%M:%S')}*")
            md.append(f"\n{msg.content}")
            md.append("\n---")

        if summary:
            md.append("\n## Résumé IA")
            md.append(f"\n{summary}")
            
        return "\n".join(md)

    @staticmethod
    def to_html(discussion: schemas.Discussion, summary: Optional[str] = None) -> str:
        """Convert discussion to HTML for PDF rendering."""
        html = []
        html.append("<!DOCTYPE html><html><head>")
        html.append("<meta charset='utf-8'>")
        html.append("<style>")
        html.append("""
            body { font-family: 'Segoe UI', system-ui, sans-serif; max-width: 800px;
                   margin: 40px auto; padding: 20px; color: #1a1a1a; line-height: 1.6; }
            h1 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 12px; }
            h2 { color: #374151; margin-top: 32px; }
            h3 { color: #4b5563; margin-bottom: 4px; }
            .meta { color: #6b7280; font-size: 0.9em; }
            .message { border-left: 3px solid #e5e7eb; padding: 12px 16px; margin: 16px 0;
                       background: #f9fafb; border-radius: 0 8px 8px 0; }
            .message.user { border-left-color: #2563eb; background: #eff6ff; }
            .speaker { font-weight: 700; font-size: 0.85em; text-transform: uppercase;
                       letter-spacing: 0.05em; color: #6b7280; }
            .timestamp { font-size: 0.75em; color: #9ca3af; }
            .summary { background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px;
                       padding: 16px; margin-top: 24px; }
            hr { border: none; border-top: 1px solid #e5e7eb; margin: 24px 0; }
            .participants { display: flex; gap: 16px; flex-wrap: wrap; }
            .participant { background: #f3f4f6; padding: 8px 12px; border-radius: 8px;
                           font-size: 0.9em; }
        """)
        html.append("</style></head><body>")
        html.append(f"<h1>🏟️ {discussion.title}</h1>")
        html.append(f"<p class='meta'><strong>Date:</strong> {discussion.created_at.strftime('%Y-%m-%d %H:%M')}</p>")
        html.append(f"<p class='meta'><strong>Question:</strong> <em>{discussion.primer}</em></p>")

        html.append("<h2>Participants</h2><div class='participants'>")
        for p in discussion.personas:
            model_info = f" — {p.llm_config.model_name}" if p.llm_config else ""
            html.append(f"<div class='participant'><strong>{p.name}</strong> ({p.role}){model_info}</div>")
        html.append("</div><hr>")

        html.append("<h2>Transcription</h2>")
        for msg in discussion.messages:
            persona = next((p for p in discussion.personas if p.id == msg.persona_id), None)
            name = persona.name if persona else msg.role.capitalize()
            css_class = "message user" if msg.role == "user" else "message"
            html.append(f"<div class='{css_class}'>")
            html.append(f"<span class='speaker'>{name}</span> ")
            html.append(f"<span class='timestamp'>{msg.timestamp.strftime('%H:%M:%S')}</span>")
            html.append(f"<p>{msg.content}</p></div>")

        if summary:
            html.append("<h2>Résumé IA</h2>")
            html.append(f"<div class='summary'>{summary}</div>")

        html.append("</body></html>")
        return "".join(html)


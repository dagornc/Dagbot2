# Quickstart: Arena V2 Enhancements

## Demo Scenarios

### 1. Persistent History
1. Navigate to the local URL.
2. Start a "Trial Discussion" with 2 personas.
3. Send 3 messages.
4. Refresh the page.
5. **Success**: The "Trial Discussion" appears in the sidebar, and clicking it restores the 3 messages.

### 2. Markdown Export
1. Inside a discussion, click the "Export" icon in the header.
2. Open the downloaded `.md` file.
3. **Success**: File contains structured headers for Personas, Primer, and the conversation log.

### 3. Persona Workbench
1. Open the "Persona Library".
2. Click "Create Custom Persona".
3. Define "The Cynic" with specific background.
4. Save it.
5. Start a New Discussion.
6. **Success**: "The Cynic" is selectable in the participant list.

## Development Setup
1. Ensure `SQLAlchemy` is installed: `pip install sqlalchemy`
2. Run database migrations (auto-init on startup).
3. Start frontend: `npm run dev`
4. Start backend: `python Code/Backend/main.py`

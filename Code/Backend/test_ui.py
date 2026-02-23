import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        context = await browser.new_context()
        page = await context.new_page()
        
        await page.goto("http://localhost:5173", wait_until="networkidle")
        await page.click("text=Nouvelle Discussion")
        await page.click("text=Éthique de l'IA")
        
        # Click start
        await page.click("text=Lancer l'Arena")
        
        # Wait a tiny bit for the thinking UI to appear (it should be very quick)
        await page.wait_for_selector("text=ANALYSE EN COURS", timeout=5000)
        
        # Capture screenshot of the chat area
        await page.screenshot(path="/Users/cdagorn/.gemini/antigravity/brain/689ec972-1821-4e6e-bc41-15223b1e18eb/orchestrator_thinking_ui.png")
        await browser.close()

asyncio.run(run())

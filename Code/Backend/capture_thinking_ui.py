import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context()
        page = await context.new_page()
        
        await page.goto("http://localhost:5173", wait_until="networkidle")
        await page.click("text=Nouvelle Discussion")
        await page.click("text=Éthique de l'IA")
        await page.click("text=Lancer l'Arena")
        
        # Wait for the "Analyse en cours..." text to appear
        await page.wait_for_selector("text=ANALYSE EN COURS", timeout=10000)
        
        # Capture screenshot
        img_path = "/Users/cdagorn/.gemini/antigravity/brain/689ec972-1821-4e6e-bc41-15223b1e18eb/orchestrator_thinking_ui.png"
        await page.screenshot(path=img_path)
        print(f"Screenshot saved to {img_path}")
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())

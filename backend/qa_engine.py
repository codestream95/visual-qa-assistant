import os
import asyncio
import io
import base64
from playwright.async_api import async_playwright
import cv2
import numpy as np
from PIL import Image
from pixelmatch.contrib.PIL import pixelmatch

class QAEngine:
    def __init__(self):
        self.viewport = {"width": 1600, "height": 900}

    async def capture_screenshot(self, url: str) -> bytes:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page(viewport=self.viewport)
            await page.goto(url, wait_until="networkidle")
            # Inject CSS to disable animations to prevent false positives
            await page.add_style_tag(content="""
                *, *::before, *::after {
                    animation: none !important;
                    transition: none !important;
                }
            """)
            await asyncio.sleep(2)
            # Capture screenshot directly into memory
            screenshot_bytes = await page.screenshot(full_page=True)
            await browser.close()
            return screenshot_bytes

    def normalize_images(self, img1_bytes: bytes, img2_bytes: bytes):
        img1 = Image.open(io.BytesIO(img1_bytes)).convert("RGBA")
        img2 = Image.open(io.BytesIO(img2_bytes)).convert("RGBA")

        # Make both images the same size
        w1, h1 = img1.size
        w2, h2 = img2.size
        max_w = max(w1, w2)
        max_h = max(h1, h2)

        new_img1 = Image.new("RGBA", (max_w, max_h), (255, 255, 255, 255))
        new_img1.paste(img1, (0, 0))
        
        new_img2 = Image.new("RGBA", (max_w, max_h), (255, 255, 255, 255))
        new_img2.paste(img2, (0, 0))

        return new_img1, new_img2

    def image_to_base64(self, img: Image.Image) -> str:
        buffered = io.BytesIO()
        img.save(buffered, format="PNG")
        return base64.b64encode(buffered.getvalue()).decode("utf-8")

    def create_side_by_side(self, img1: Image.Image, img2: Image.Image) -> Image.Image:
        w, h = img1.size
        sbs = Image.new("RGBA", (w * 2, h))
        sbs.paste(img1, (0, 0))
        sbs.paste(img2, (w, 0))
        return sbs

    async def compare(self, ref_input, cand_input):
        ref_bytes = None
        cand_bytes = None

        # Capture screenshots if inputs are URLs
        if isinstance(ref_input, str) and (ref_input.startswith("http://") or ref_input.startswith("https://")):
            ref_bytes = await self.capture_screenshot(ref_input)
        else:
            ref_bytes = ref_input # Should be bytes from file upload
            
        if isinstance(cand_input, str) and (cand_input.startswith("http://") or cand_input.startswith("https://")):
            cand_bytes = await self.capture_screenshot(cand_input)
        else:
            cand_bytes = cand_input

        # 1. Normalize
        img_ref, img_cand = self.normalize_images(ref_bytes, cand_bytes)
        w, h = img_ref.size

        # 2. Side-by-side
        img_sbs = self.create_side_by_side(img_ref, img_cand)

        # 3. Diff Highlight using Pixelmatch
        img_diff = Image.new("RGBA", img_ref.size)
        mismatched_pixels = pixelmatch(img_ref, img_cand, img_diff, includeAA=True, threshold=0.1)

        # Calculate percentage difference
        total_pixels = w * h
        diff_percentage = (mismatched_pixels / total_pixels) * 100

        # Determine Severity
        if diff_percentage == 0:
            severity = "None"
        elif diff_percentage < 2:
            severity = "Minor"
        elif diff_percentage < 10:
            severity = "Moderate"
        else:
            severity = "Major"

        # 4. Find Issues and create Annotated Image
        issues = []
        
        diff_cv = cv2.cvtColor(np.array(img_diff), cv2.COLOR_RGBA2RGB)
        lower_red = np.array([200, 0, 0])
        upper_red = np.array([255, 50, 50])
        mask = cv2.inRange(diff_cv, lower_red, upper_red)

        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        img_cand_cv = cv2.cvtColor(np.array(img_cand), cv2.COLOR_RGBA2RGB)
        
        for cnt in contours:
            x, y, cw, ch = cv2.boundingRect(cnt)
            if cw > 5 and ch > 5:
                cv2.rectangle(img_cand_cv, (x, y), (x + cw, y + ch), (0, 0, 255), 2)
                
                issue_type = "layout/spacing" if cw > 200 or ch > 200 else ("typography" if ch < 40 else "content mismatch")
                issues.append({
                    "type": issue_type,
                    "location": f"x:{x}, y:{y}, w:{cw}, h:{ch}",
                    "description": f"Mismatch detected in bounding box ({cw}x{ch})",
                    "suggestion": "Review styling and content in this area to match reference."
                })

        img_annotated = Image.fromarray(cv2.cvtColor(img_cand_cv, cv2.COLOR_RGB2RGBA))

        # Convert images to base64 strings
        b64_sbs = self.image_to_base64(img_sbs)
        b64_diff = self.image_to_base64(img_diff)
        b64_annotated = self.image_to_base64(img_annotated)

        # Return JSON report
        return {
            "difference_score": f"{diff_percentage:.2f}%",
            "total_mismatches": mismatched_pixels,
            "severity": severity,
            "images": {
                "side_by_side": b64_sbs,
                "diff_highlight": b64_diff,
                "annotated_issues": b64_annotated
            },
            "issues": issues[:20]
        }

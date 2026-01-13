import os
import time
import logging
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
from bs4 import BeautifulSoup
import requests

logger = logging.getLogger(__name__)

class DeepWebScraper:
    """
    Advanced Web Scraping Tool (AWT) - Python Implementation
    Mimics the functionality of the requested tool:
    - Dynamic Content Handling (Selenium)
    - Headless Mode
    - Content Extraction
    """
    def __init__(self, headless=True):
        self.options = Options()
        if headless:
            self.options.add_argument("--headless=new")
        self.options.add_argument("--no-sandbox")
        self.options.add_argument("--disable-dev-shm-usage")
        self.options.add_argument("--disable-gpu")
        self.options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
        
        try:
            self.service = Service(ChromeDriverManager().install())
        except Exception as e:
            logger.warning(f"Could not install ChromeDriver: {e}. Scraping might fail.")
            self.service = None

    def scrape(self, url: str, max_chars: int = 5000) -> str:
        """
        Scrapes a URL using Selenium to handle dynamic content.
        """
        if not self.service:
            return self._fallback_scrape(url)

        driver = None
        try:
            driver = webdriver.Chrome(service=self.service, options=self.options)
            driver.set_page_load_timeout(30)
            driver.get(url)
            
            # Dynamic Content Handling: Scroll page
            self._scroll_page(driver)

            # Wait for body
            WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.TAG_NAME, "body")))
            
            # Extract text
            page_source = driver.page_source
            soup = BeautifulSoup(page_source, "html.parser")
            
            # Clean
            for element in soup(["script", "style", "nav", "footer", "header", "aside", "noscript"]):
                element.decompose()
            
            # Intelligent Text Extraction
            content = self._extract_main_content(soup)
            
            return content[:max_chars]

        except Exception as e:
            logger.error(f"Selenium scraping failed for {url}: {e}")
            return self._fallback_scrape(url)
        finally:
            if driver:
                driver.quit()

    def _scroll_page(self, driver):
        """Scrolls through pages to load all dynamic content."""
        try:
            total_height = int(driver.execute_script("return document.body.scrollHeight"))
            for i in range(1, total_height, 500):
                driver.execute_script(f"window.scrollTo(0, {i});")
                time.sleep(0.1)
        except Exception:
            pass

    def _extract_main_content(self, soup):
        # Prioritize article content
        article = soup.find("article")
        if article:
            return article.get_text(separator="\n", strip=True)
        
        # Fallback to main
        main = soup.find("main")
        if main:
            return main.get_text(separator="\n", strip=True)
            
        # Fallback to substantial paragraphs
        paragraphs = soup.find_all("p")
        text_blocks = [p.get_text(strip=True) for p in paragraphs if len(p.get_text(strip=True)) > 50]
        return "\n\n".join(text_blocks)

    def _fallback_scrape(self, url: str) -> str:
        """Simple requests-based scraper as fallback"""
        try:
            headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
            r = requests.get(url, headers=headers, timeout=10)
            if r.status_code != 200:
                return ""
            
            soup = BeautifulSoup(r.text, "html.parser")
            for element in soup(["script", "style", "nav", "footer"]):
                element.decompose()
                
            return self._extract_main_content(soup)
        except Exception as e:
            logger.error(f"Fallback scraping failed for {url}: {e}")
            return ""

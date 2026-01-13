import os
import json
import re
import time
from typing import Any, Optional
from dotenv import load_dotenv
from .models import Level0Output, Level1Output, Level2Output, Level3Output, Level4Output, Level5Output, Level6Output
from .tools.api import search_web, search_news, search_crossref, search_arxiv

load_dotenv()

from openai import OpenAI
from openai import APIConnectionError, APITimeoutError, APIStatusError, AuthenticationError, RateLimitError


def _env_float(name: str, default: float) -> float:
    raw = (os.getenv(name) or "").strip()
    if not raw:
        return default
    try:
        return float(raw)
    except Exception:
        return default


def _env_int(name: str, default: int) -> int:
    raw = (os.getenv(name) or "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except Exception:
        return default


def _mask_key(key: str) -> str:
    key = (key or "").strip()
    if not key:
        return ""
    if len(key) <= 10:
        return "*" * len(key)
    return f"{key[:6]}***{key[-4:]}"


class _OpenAIKeyPool:
    def __init__(self, keys: list[str]):
        self._keys = keys
        self._dead: set[str] = set()
        self._rate_limited_until: dict[str, float] = {}
        self._cursor = 0

    @staticmethod
    def from_env() -> "_OpenAIKeyPool":
        single = (os.getenv("OPENAI_API_KEY") or "").strip()
        raw = (os.getenv("OPENAI_API_KEYS") or "").strip()
        keys: list[str] = []
        if single:
            keys.append(single)
        if raw:
            for part in re.split(r"[,\s]+", raw):
                part = part.strip()
                if part:
                    keys.append(part)
        seen: set[str] = set()
        unique: list[str] = []
        for k in keys:
            if k and k not in seen:
                unique.append(k)
                seen.add(k)
        keys = unique
        if not keys:
            raise ValueError("Set OPENAI_API_KEY or OPENAI_API_KEYS in .env")
        return _OpenAIKeyPool(keys)

    def _eligible(self, key: str, now: float) -> bool:
        if key in self._dead:
            return False
        until = self._rate_limited_until.get(key)
        if until is not None and now < until:
            return False
        return True

    def next_key(self) -> str:
        now = time.time()
        for _ in range(len(self._keys)):
            key = self._keys[self._cursor % len(self._keys)]
            self._cursor += 1
            if self._eligible(key, now):
                return key
        raise RuntimeError("No usable OpenAI keys (all dead or rate-limited)")

    def mark_dead(self, key: str) -> None:
        self._dead.add(key)

    def mark_rate_limited(self, key: str, retry_after_s: float) -> None:
        self._rate_limited_until[key] = time.time() + max(1.0, retry_after_s)


class MarketAnalysisAgent:
    def __init__(self):
        self._provider = (os.getenv("LLM_PROVIDER") or "openai").strip().lower()
        self.context = {}

        if self._provider == "gemini":
            import google.generativeai as genai

            api_key = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip()
            if not api_key:
                raise ValueError("Set GEMINI_API_KEY/GOOGLE_API_KEY for LLM_PROVIDER=gemini")

            genai.configure(api_key=api_key)
            self._gemini_model_name = (os.getenv("GEMINI_MODEL") or "models/gemini-2.0-flash-lite").strip()
            self._gemini_model = genai.GenerativeModel(self._gemini_model_name)
            self._gemini_min_interval_s = _env_float("GEMINI_MIN_INTERVAL_S", 2.0)
            self._gemini_max_calls_per_run = _env_int("GEMINI_MAX_CALLS_PER_RUN", 25)
            self._gemini_max_output_tokens = _env_int("GEMINI_MAX_OUTPUT_TOKENS", 8192)
            self._gemini_call_count = 0
            self._gemini_last_call_at = 0.0
        else:
            self._openai_pool = _OpenAIKeyPool.from_env()
            self._openai_model = (os.getenv("OPENAI_MODEL") or "gpt-4o-mini").strip()

    def _call_llm(self, prompt: str, schema: Any = None) -> str:
        if self._provider == "gemini":
            return self._call_gemini(prompt=prompt, schema=schema)
        return self._call_openai(prompt=prompt, schema=schema)

    def _call_gemini(self, prompt: str, schema: Any = None) -> str:
        self._gemini_call_count += 1
        if self._gemini_call_count > self._gemini_max_calls_per_run:
            raise RuntimeError("Gemini call cap reached for this run (GEMINI_MAX_CALLS_PER_RUN)")

        now = time.time()
        wait_s = (self._gemini_last_call_at + self._gemini_min_interval_s) - now
        if wait_s > 0:
            time.sleep(wait_s)
        self._gemini_last_call_at = time.time()

        generation_config: dict[str, Any] = {"max_output_tokens": self._gemini_max_output_tokens}
        if schema:
            generation_config["response_mime_type"] = "application/json"

        full_prompt = (
            "You are an agentic R&D market-analysis and deliverable-generation system for Indian government and "
            "strategic R&D organisations (DRDO, ISRO, HAL, DPSUs, national labs, IITs). "
            "Follow the user's level-gated execution rules. Return strict JSON only matching the requested structure.\n\n"
            + prompt
        )

        resp = self._gemini_model.generate_content(full_prompt, generation_config=generation_config)
        text = getattr(resp, "text", None)
        if isinstance(text, str) and text.strip():
            # Clean up markdown code blocks if present
            cleaned = text.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            elif cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            return cleaned.strip()
        return json.dumps(getattr(resp, "to_dict", lambda: {})())

    def _call_openai(self, prompt: str, schema: Any = None) -> str:
        system_text = (
            "You are an agentic R&D market-analysis and deliverable-generation system "
            "for Indian government and strategic R&D organisations (DRDO, ISRO, HAL, DPSUs, national labs, IITs). "
            "Follow the user's level-gated execution rules. "
            "Return strict JSON only matching the requested structure."
        )

        response_format = {"type": "json_object"} if schema else None
        last_err: Optional[Exception] = None

        for _ in range(max(3, len(self._openai_pool._keys) * 2)):
            key = self._openai_pool.next_key()
            client = OpenAI(api_key=key)
            try:
                resp = client.responses.create(
                    model=self._openai_model,
                    input=[
                        {"role": "system", "content": system_text},
                        {"role": "user", "content": prompt},
                    ],
                    response_format=response_format,
                )
                text = getattr(resp, "output_text", None)
                if isinstance(text, str) and text.strip():
                    return text
                return json.dumps(resp.model_dump())
            except AuthenticationError as e:
                self._openai_pool.mark_dead(key)
                last_err = e
            except RateLimitError as e:
                retry_after = 30.0
                try:
                    retry_after = float(getattr(getattr(e, "response", None), "headers", {}).get("retry-after", 30))
                except Exception:
                    retry_after = 30.0
                self._openai_pool.mark_rate_limited(key, retry_after_s=retry_after)
                last_err = e
            except (APITimeoutError, APIConnectionError) as e:
                last_err = e
                time.sleep(1.5)
            except APIStatusError as e:
                status = getattr(e, "status_code", None)
                if status in (401, 403):
                    self._openai_pool.mark_dead(key)
                elif status == 429:
                    self._openai_pool.mark_rate_limited(key, retry_after_s=30.0)
                last_err = e
            except Exception as e:
                last_err = e

        raise RuntimeError(f"LLM call failed after rotating keys. Last error: {last_err}")

    def execute_level_0(self, topic: str) -> Level0Output:
        """
        LEVEL 0 — SCOPE LOCK
        Objective: Understand and freeze the technology/product scope.
        """
        print(f"--- Executing Level 0 for: {topic} ---")
        
        # 1. Gather initial context (optional, but good for grounding)
        search_results = search_web(f"what is {topic} technology definition")
        
        # 2. Construct Prompt
        prompt = f"""
        Task: Perform Level 0 Scope Definition for the topic: "{topic}".
        
        Search Context:
        {json.dumps(search_results, indent=2)}
        
        Requirements:
        1. Define the technology in 3 precise sentences.
        2. List 3 key application domains (e.g., Defence, Space, Civil).
        3. List 3 key assumptions for this analysis.
        4. List 3 key exclusions (what we are NOT covering).
        5. Write a 5-line summary.
        6. List the sources used based on the Search Context.
        
        Output JSON format:
        {{
            "technology_definition": "...",
            "application_domains": ["..."],
            "assumptions": ["..."],
            "exclusions": ["..."],
            "summary": "...",
            "sources": [{{ "title": "...", "url": "..." }}]
        }}
        """
        
        # 3. Call LLM
        response_text = self._call_llm(prompt, schema=True)
        
        # 4. Parse and Validate
        try:
            data = json.loads(response_text)
            output = Level0Output(**data)
            self.context['level_0'] = output.model_dump()
            return output
        except Exception as e:
            print(f"Error parsing Level 0 output: {e}")
            print(f"Raw response: {response_text}")
            raise

    def execute_level_1(self, scope_data: Level0Output) -> Level1Output:
        """
        LEVEL 1 — REQUIREMENTS & TRL ASSESSMENT
        Objective: Define technical specs and maturity using Multi-Source Intelligence.
        """
        print(f"--- Executing Level 1 for: {scope_data.technology_definition[:50]}... ---")
        
        # 1. Multi-Source Gathering
        print(f"  > Searching Papers (ArXiv)...")
        papers = search_arxiv(scope_data.technology_definition)
        
        print(f"  > Searching News...")
        news = search_news(f"{scope_data.technology_definition} latest test launch development")
        
        print(f"  > Searching Web (Tavily)...")
        web_context = search_web(f"{scope_data.technology_definition} TRL readiness level India technical requirements")
        
        combined_context = {
            "academic_papers": papers,
            "news_articles": news,
            "web_search": web_context
        }
        
        # 2. Construct Prompt
        prompt = f"""
        Task: Perform Level 1 Requirements & TRL Analysis.
        
        Scope Context:
        {scope_data.model_dump_json()}
        
        Multi-Source Intelligence:
        {json.dumps(combined_context, indent=2)}
        
        Requirements:
        1. List 3 key technical requirements (Functional/Performance) with metrics/targets.
        2. Assess the current TRL (1-9) in the Indian context. 
           - **CRITICAL**: Cite specific evidence from the provided 'academic_papers', 'news_articles', or 'web_search'.
           - Example: "TRL 6 achieved as per [Paper Title]..."
        3. List gaps preventing TRL advancement.
        4. List concrete R&D steps/actions required to move from the current TRL to the next level.
        5. List sources used (include URLs).
        
        Output JSON format:
        {{
            "requirements": [
                {{ "id": "REQ-01", "description": "...", "type": "Functional", "metric": "...", "target_value": "..." }}
            ],
            "trl_assessment": {{
                "current_trl": 5,
                "justification": "...",
                "evidence": ["..."]
            }},
            "gap_list": ["..."],
            "trl_advancement_plan": ["Step 1...", "Step 2..."],
            "sources": [{{ "title": "...", "url": "..." }}]
        }}
        """
        
        # 3. Call LLM
        response_text = self._call_llm(prompt, schema=True)
        
        # 4. Parse and Validate
        try:
            data = json.loads(response_text)
            output = Level1Output(**data)
            self.context['level_1'] = output.model_dump()
            return output
        except Exception as e:
            print(f"Error parsing Level 1 output: {e}")
            print(f"Raw response: {response_text}")
            raise

    def execute_level_2(self, scope_data: Level0Output, req_data: Level1Output) -> Level2Output:
        """
        LEVEL 2 — USE-CASES & CAPABILITY GAP ANALYSIS
        Objective: Prove why this technology matters operationally.
        """
        print(f"--- Executing Level 2 for: {scope_data.technology_definition[:50]}... ---")
        
        # 1. Gather Context
        search_query = f"{scope_data.technology_definition} use cases defence space india capability gaps"
        search_results = search_web(search_query)
        
        # 2. Construct Prompt
        prompt = f"""
        Task: Perform Level 2 Use-Case & Capability Gap Analysis.
        
        Scope Context:
        {scope_data.model_dump_json()}
        
        Requirements Context:
        {req_data.model_dump_json()}
        
        Search Context:
        {json.dumps(search_results, indent=2)}
        
        Requirements:
        1. Identify concrete use-cases relevant to Indian R&D / defence / space context.
        2. Map each use-case to capability gaps in existing systems.
        3. Define acceptance-level performance thresholds (numbers, not adjectives).
        4. List sources used.
        
        Output JSON format:
        {{
            "use_case_matrix": [
                {{ "use_case": "...", "current_capability": "...", "capability_gap": "...", "acceptance_threshold": "..." }}
            ],
            "acceptance_criteria": {{
                "Criterion 1": "Threshold 1",
                "Criterion 2": "Threshold 2"
            }},
            "sources": [{{ "title": "...", "url": "..." }}]
        }}
        """
        
        # 3. Call LLM
        response_text = self._call_llm(prompt, schema=True)
        
        # 4. Parse and Validate
        try:
            data = json.loads(response_text)
            output = Level2Output(**data)
            self.context['level_2'] = output.model_dump()
            return output
        except Exception as e:
            print(f"Error parsing Level 2 output: {e}")
            print(f"Raw response: {response_text}")
            raise

    def execute_level_3(self, scope_data: Level0Output) -> Level3Output:
        """
        LEVEL 3 — MARKET & ECOSYSTEM ANALYSIS
        Objective: Map the landscape (Competitors, Suppliers, Users) with Subsystem Deep-Dive.
        """
        print(f"--- Executing Level 3 for: {scope_data.technology_definition[:50]}... ---")
        
        # Phase 1: High-Level Ecosystem & Subsystem Identification
        print("  > Identifying Subsystems...")
        subsystem_query = f"{scope_data.technology_definition} major subsystems architecture components breakdown"
        initial_search = search_web(subsystem_query)
        
        # Ask LLM to identify subsystems first
        pre_prompt = f"""
        Identify 3-5 MAJOR SUBSYSTEMS for: {scope_data.technology_definition}.
        Return ONLY a JSON list of strings. Example: ["Propulsion", "Avionics", "Payload"]
        Context: {json.dumps(initial_search)}
        """
        try:
            subsystems_text = self._call_llm(pre_prompt)
            # Cleanup json
            subsystems_text = subsystems_text.replace("```json", "").replace("```", "").strip()
            subsystems_list = json.loads(subsystems_text)
            if isinstance(subsystems_list, dict) and "subsystems" in subsystems_list:
                subsystems_list = subsystems_list["subsystems"]
        except:
            subsystems_list = ["Core System", "Control Unit", "Power System"] # Fallback
            
        print(f"  > Identified Subsystems: {subsystems_list}")
        
        # Phase 2: Targeted Supplier Search for each Subsystem
        subsystem_data = []
        for sub in subsystems_list:
            print(f"  > Searching suppliers for: {sub}...")
            # Targeted query
            query = f"suppliers manufacturers of {sub} for {scope_data.technology_definition} India Global contact"
            results = search_web(query, num_results=3)
            subsystem_data.append({
                "subsystem": sub,
                "search_results": results
            })
            
        # Phase 3: Final Synthesis
        prompt = f"""
        Task: Perform Level 3 Market & Ecosystem Analysis.
        
        Scope Context:
        {scope_data.model_dump_json()}
        
        Subsystem Search Data:
        {json.dumps(subsystem_data, indent=2)}
        
        General Ecosystem Data:
        {json.dumps(initial_search, indent=2)}
        
        Requirements:
        1. Map the Ecosystem: Users, Competitors, Stakeholders.
        2. Identify specific Suppliers.
        3. **CRITICAL**: Fill the 'subsystems' list. For each subsystem identified ({subsystems_list}), list:
           - Key components.
           - **Specific Suppliers** found in the search data (Names + Website/Details).
        4. Identify Ongoing Programs.
        5. List sources.
        
        Output JSON format:
        {{
            "ecosystem_map": {{
                "users": ["..."],
                "suppliers": [
                    {{ "name": "...", "origin": "Indian", "details": "http://..." }},
                    {{ "name": "...", "origin": "Global", "details": "http://..." }}
                ],
                "competitors": [
                    {{ "name": "...", "technology": "...", "key_features": ["..."] }}
                ],
                "stakeholders": ["..."]
            }},
            "subsystems": [
                {{
                    "name": "{subsystems_list[0]}",
                    "description": "...",
                    "key_components": ["..."],
                    "suppliers": [
                        {{ "name": "...", "origin": "Global", "details": "http://..." }}
                    ]
                }}
            ],
            "ongoing_programs": ["..."],
            "sources": [{{ "title": "...", "url": "..." }}]
        }}
        """
        
        # 3. Call LLM
        response_text = self._call_llm(prompt, schema=True)
        
        # 4. Parse and Validate
        try:
            data = json.loads(response_text)
            output = Level3Output(**data)
            self.context['level_3'] = output.model_dump()
            return output
        except Exception as e:
            print(f"Error parsing Level 3 output: {e}")
            print(f"Raw response: {response_text}")
            raise

    def execute_level_4(self, scope_data: Level0Output) -> Level4Output:
        """
        LEVEL 4 — IP, STANDARDS & REGULATORY
        Objective: Check freedom to operate and compliance.
        """
        print(f"--- Executing Level 4 for: {scope_data.technology_definition[:50]}... ---")
        
        # 1. Gather Context
        search_query = f"{scope_data.technology_definition} patents standards regulations export control MTCR india"
        search_results = search_web(search_query)
        
        # 2. Construct Prompt
        prompt = f"""
        Task: Perform Level 4 IP, Standards & Regulatory Analysis.
        
        Scope Context:
        {scope_data.model_dump_json()}
        
        Search Context:
        {json.dumps(search_results, indent=2)}
        
        Requirements:
        1. Summarize the Patent Landscape (who owns key IP? is it crowded?).
        2. List relevant Technical Standards (MIL-STD, IEEE, ISO, etc.).
        3. Identify Regulatory Risks (Environment, Safety, Airspace).
        4. Identify Export Control Risks (MTCR, ITAR, Wassenar Arrangement).
        5. List sources used.
        
        Output JSON format:
        {{
            "patent_landscape_summary": "...",
            "standards_checklist": ["..."],
            "regulatory_risks": ["..."],
            "export_control_risks": ["..."],
            "sources": [{{ "title": "...", "url": "..." }}]
        }}
        """
        
        # 3. Call LLM
        response_text = self._call_llm(prompt, schema=True)
        
        # 4. Parse and Validate
        try:
            data = json.loads(response_text)
            output = Level4Output(**data)
            self.context['level_4'] = output.model_dump()
            return output
        except Exception as e:
            print(f"Error parsing Level 4 output: {e}")
            print(f"Raw response: {response_text}")
            raise

    def execute_level_5(self, scope_data: Level0Output) -> Level5Output:
        """
        LEVEL 5 — RISK REGISTER
        Objective: Identify risks and mitigation strategies.
        """
        print(f"--- Executing Level 5 for: {scope_data.technology_definition[:50]}... ---")
        
        # 1. Gather Context
        search_query = f"{scope_data.technology_definition} technical risks programmatic risks supply chain risks india"
        search_results = search_web(search_query)
        
        # 2. Construct Prompt
        prompt = f"""
        Task: Perform Level 5 Risk Register Analysis.
        
        Scope Context:
        {scope_data.model_dump_json()}
        
        Search Context:
        {json.dumps(search_results, indent=2)}
        
        Requirements:
        1. Identify Technical Risks (e.g., combustion instability, thermal failure).
        2. Identify Programmatic/Market Risks (e.g., funding cuts, export bans, competitor first-mover).
        3. Assign Likelihood (High/Med/Low) and Impact (High/Med/Low).
        4. Propose concrete Mitigation Strategies.
        5. Create a high-level Mitigation Roadmap (key steps to de-risk).
        6. List sources used.
        
        Output JSON format:
        {{
            "risk_register": [
                {{ "description": "...", "category": "Technical/Programmatic", "likelihood": "High", "impact": "High", "mitigation": "..." }}
            ],
            "mitigation_roadmap": ["..."],
            "sources": [{{ "title": "...", "url": "..." }}]
        }}
        """
        
        # 3. Call LLM
        response_text = self._call_llm(prompt, schema=True)
        
        # 4. Parse and Validate
        try:
            data = json.loads(response_text)
            output = Level5Output(**data)
            self.context['level_5'] = output.model_dump()
            return output
        except Exception as e:
            print(f"Error parsing Level 5 output: {e}")
            print(f"Raw response: {response_text}")
            raise

    def execute_level_6(self, scope_data: Level0Output, trl_data: Level1Output, risk_data: Level5Output) -> Level6Output:
        """
        LEVEL 6 — CONSOLIDATED DELIVERABLE
        Objective: Generate Executive Summary and Go/No-Go recommendation.
        """
        print(f"--- Executing Level 6 for: {scope_data.technology_definition[:50]}... ---")
        
        # 1. Construct Prompt
        prompt = f"""
        Task: Generate Level 6 Consolidated Deliverable.
        
        Scope:
        {scope_data.model_dump_json()}
        
        TRL Status:
        {trl_data.model_dump_json()}
        
        Risks:
        {risk_data.model_dump_json()}
        
        Requirements:
        1. Write a high-impact Executive Summary (max 200 words) for decision makers.
        2. Create a Deliverables Index (list of key artifacts generated in this report).
        3. Provide a clear Readiness Statement (Go / No-Go / Conditional Go) with rationale.
        4. List sources used.
        
        Output JSON format:
        {{
            "executive_summary": "...",
            "deliverables_index": ["..."],
            "readiness_statement": "...",
            "sources": [{{ "title": "...", "url": "..." }}]
        }}
        """
        
        # 2. Call LLM
        response_text = self._call_llm(prompt, schema=True)
        
        # 3. Parse and Validate
        try:
            data = json.loads(response_text)
            output = Level6Output(**data)
            self.context['level_6'] = output.model_dump()
            return output
        except Exception as e:
            print(f"Error parsing Level 6 output: {e}")
            print(f"Raw response: {response_text}")
            raise

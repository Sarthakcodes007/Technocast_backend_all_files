import sys
import json
from src.agent import MarketAnalysisAgent

def main():
    print("==================================================")
    print("   MARKET ANALYSIS AGENT - INDIAN R&D CONTEXT    ")
    print("==================================================")
    
    if len(sys.argv) > 1:
        topic = " ".join(sys.argv[1:])
    else:
        topic = input("Enter the Technology/Product to analyze: ").strip()
    
    if not topic:
        print("Error: No topic provided.")
        return

    try:
        agent = MarketAnalysisAgent()
        
        # --- LEVEL 0 ---
        print("\n[LEVEL 0] Initiating Scope Lock...")
        l0_output = agent.execute_level_0(topic)
        
        print("\n--- Level 0 Output ---")
        print(json.dumps(l0_output.model_dump(), indent=2))
        
        print("\n[SYSTEM] Level 0 Complete. Automatically proceeding to Level 1 as requested...")
        
        # --- LEVEL 1 ---
        print("\n[LEVEL 1] Initiating Requirements & TRL Analysis...")
        l1_output = agent.execute_level_1(l0_output)
        
        print("\n--- Level 1 Output ---")
        print(json.dumps(l1_output.model_dump(), indent=2))
        
        print("\n[SYSTEM] Level 1 Complete. Automatically proceeding to Level 2 as requested...")
        
        # --- LEVEL 2 ---
        print("\n[LEVEL 2] Initiating Use-Cases & Capability Gap Analysis...")
        l2_output = agent.execute_level_2(l0_output, l1_output)
        
        print("\n--- Level 2 Output ---")
        print(json.dumps(l2_output.model_dump(), indent=2))
        
        print("\n[SYSTEM] Level 2 Complete. Automatically proceeding to Level 3 as requested...")
        
        # --- LEVEL 3 ---
        print("\n[LEVEL 3] Initiating Market & Ecosystem Analysis...")
        l3_output = agent.execute_level_3(l0_output)
        
        print("\n--- Level 3 Output ---")
        print(json.dumps(l3_output.model_dump(), indent=2))
        
        print("\n[SYSTEM] Level 3 Complete. Automatically proceeding to Level 4 as requested...")
        
        # --- LEVEL 4 ---
        print("\n[LEVEL 4] Initiating IP, Standards & Regulatory Analysis...")
        l4_output = agent.execute_level_4(l0_output)
        
        print("\n--- Level 4 Output ---")
        print(json.dumps(l4_output.model_dump(), indent=2))
        
        print("\n[SYSTEM] Level 4 Complete. Automatically proceeding to Level 5 as requested...")
        
        # --- LEVEL 5 ---
        print("\n[LEVEL 5] Initiating Risk Register Analysis...")
        l5_output = agent.execute_level_5(l0_output)
        
        print("\n--- Level 5 Output ---")
        print(json.dumps(l5_output.model_dump(), indent=2))
        
        print("\n[SYSTEM] Level 5 Complete. Automatically proceeding to Level 6 as requested...")
        
        # --- LEVEL 6 ---
        print("\n[LEVEL 6] Initiating Consolidated Deliverable Generation...")
        l6_output = agent.execute_level_6(l0_output, l1_output, l5_output)
        
        print("\n--- Level 6 Output ---")
        print(json.dumps(l6_output.model_dump(), indent=2))
        
        print("\n[SYSTEM] All Levels Complete. Market Analysis Agent Finished Successfully.")
        
    except Exception as e:
        print(f"\n[ERROR] Agent failed: {e}")

if __name__ == "__main__":
    main()

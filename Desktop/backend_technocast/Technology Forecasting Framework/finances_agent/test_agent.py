from finances_agent.agent import FinancialAgent
import json

def test():
    agent = FinancialAgent()
    
    print("\n\n>>> TEST 1: COMPANY (Tesla) <<<")
    res1 = agent.run("Tesla")
    print(json.dumps(res1.model_dump(), indent=2, default=str))
    
    print("\n\n>>> TEST 2: TECHNOLOGY (Generative AI) <<<")
    res2 = agent.run("Generative AI")
    print(json.dumps(res2.model_dump(), indent=2, default=str))

if __name__ == "__main__":
    test()

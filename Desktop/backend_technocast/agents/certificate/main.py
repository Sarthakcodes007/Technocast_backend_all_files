from .graph import build_graph

def run_agent(technology: str):
    graph = build_graph()
    result = graph.invoke({"technology": technology})
    return result

if __name__ == "__main__":
    tech = input("Enter technology to evaluate: ")
    output = run_agent(tech)

    print("\nMarket-Standard Certifications to Look For:\n")
    for cert in output["certifications"]:
        print(f"- {cert['name']} ({cert['issuer']})")
        print(f"  Category: {cert['category']}")
        print(f"  Why it matters: {cert['relevance']}")
        confidence = cert.get("confidence", "N/A")
        print(f"  Confidence: {confidence}")
        print(f"  Source: {cert['source']}\n")

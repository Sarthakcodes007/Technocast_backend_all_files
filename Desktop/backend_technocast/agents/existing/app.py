from agents.existing.graph.workflow import build_graph

def main():
    graph = build_graph()

    user_prompt = input("Enter your technology requirement: ")

    result = graph.invoke({"user_prompt": user_prompt})

    print("\n=== BEST MATCHING COMPANIES ===\n")
    for company in result["final"]:
        print(company.model_dump())
        print("-" * 80)

if __name__ == "__main__":
    main()

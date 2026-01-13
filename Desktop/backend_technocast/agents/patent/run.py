from graph import app

initial_state = {
    "user_prompt": input("Enter prompt: "),
    "search_query": input("Enter same prompt again (initial search query): "),
    "patents": [],
    "summaries": [],
    "decision": None,
    "iteration": 0
}

final_state = app.invoke(initial_state)

print("\nFINAL OUTPUT:\n")
for s in final_state["summaries"]:
    print(s)

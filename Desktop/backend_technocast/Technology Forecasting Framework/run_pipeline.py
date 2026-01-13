from pipeline.orchestrator import TechnoCastPipeline
import sys

def main():
    if len(sys.argv) > 1:
        topic = sys.argv[1]
    else:
        print("Welcome to TechnoCast Pipeline")
        topic = input("Enter Technology Topic to Analyze: ")
        
    if not topic:
        print("No topic entered. Exiting.")
        return

    pipeline = TechnoCastPipeline()
    data = pipeline.run_pipeline(topic)
    pipeline.generate_report_markdown(data, filename=f"Report_{topic.replace(' ', '_')}.md")

if __name__ == "__main__":
    main()

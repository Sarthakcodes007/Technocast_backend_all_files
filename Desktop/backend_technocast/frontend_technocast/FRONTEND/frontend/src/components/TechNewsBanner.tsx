import React from "react";

type NewsArticle = {
  id: number;
  title: string;
  description: string;
  image: string;
  url: string;
};

const sampleNews: NewsArticle[] = [
  { id: 1, title: "AI Breakthrough in 2025", description: "A new AI model surpasses all benchmarks.", image: "ai.jpg", url: "https://example.com/news1" },
  { id: 2, title: "Quantum Computing Milestone", description: "Researchers achieve stable quantum entanglement.", image: "quantum.jpg", url: "https://example.com/news2" },
  { id: 3, title: "Robotics Revolution", description: "New humanoid robots perform complex tasks.", image: "robotics.jpg", url: "https://example.com/news3" },
  { id: 4, title: "IoT Expansion", description: "IoT devices reach new integration levels.", image: "iot.png", url: "https://example.com/news4" },
  { id: 5, title: "Blockchain Adoption", description: "New blockchain protocols gain traction.", image: "blockchain.jpg", url: "https://example.com/news5" },
  { id: 6, title: "AR/VR in Education", description: "AR/VR tools reshape classrooms.", image: "AR.jpg", url: "https://example.com/news6" },
];

const TechNewsBanner: React.FC = () => {
  return (
    <div className="mt-14 w-full">
      <h3 className="text-3xl font-bold text-blue-800 mb-4">Latest Tech News</h3>

      <div className="w-full overflow-hidden mt-8 ">
        <div className="flex gap-4 animate-scroll">
          {sampleNews.map((article) => (
            <div key={article.id} className="flex-shrink-0 w-64 bg-white rounded-xl shadow-md border border-neutral-200 overflow-hidden">
              <div className="h-40">
                <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <h4 className="font-bold text-lg text-neutral-800 mb-2">{article.title}</h4>
                <p className="text-sm text-neutral-600 mb-2">{article.description}</p>
                <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-blue-900 font-semibold hover:underline text-sm">
                  Read more
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .animate-scroll {
          display: flex;
          gap: 1rem;
          animation: scroll 30s linear infinite;
        }
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
};

export default TechNewsBanner;

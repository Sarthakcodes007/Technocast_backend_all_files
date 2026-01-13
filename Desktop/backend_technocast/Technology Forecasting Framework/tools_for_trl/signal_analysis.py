import networkx as nx
from typing import List, Tuple, Dict, Any

class SignalAnalysis:
    """
    Identifies weak signals using Knowledge Graphs.
    Nodes: Concepts/Entities
    Edges: Co-occurrence or Relationship
    Weak Signal: Low weight edges or bridges between clusters.
    """
    
    def __init__(self):
        self.graph = nx.Graph()

    def build_graph(self, entities: List[str], relations: List[Tuple[str, str, float]]):
        """
        entities: List of node names
        relations: List of (node1, node2, weight)
        """
        self.graph.add_nodes_from(entities)
        self.graph.add_weighted_edges_from(relations)

    def identify_signals(self) -> Dict[str, Any]:
        """
        Analyze the graph to find weak edges and strong edges.
        """
        weak_edges = []
        strong_edges = []
        
        # Simple thresholding logic. In reality, this would use betweenness centrality or clustering.
        weights = [d['weight'] for u, v, d in self.graph.edges(data=True)]
        if not weights:
            return {"error": "No edges in graph"}
            
        avg_weight = sum(weights) / len(weights)
        
        for u, v, d in self.graph.edges(data=True):
            w = d['weight']
            if w < avg_weight * 0.5:
                weak_edges.append((u, v, w))
            elif w > avg_weight * 1.5:
                strong_edges.append((u, v, w))
                
        # Centrality
        centrality = nx.degree_centrality(self.graph)
        top_nodes = sorted(centrality.items(), key=lambda x: x[1], reverse=True)[:5]
        
        return {
            "weak_signals": weak_edges,
            "strong_trends": strong_edges,
            "key_concepts": top_nodes
        }

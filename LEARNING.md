# Chapter 34: GraphRAG — Knowledge Graphs + Vector Search

GraphRAG builds a knowledge graph from document chunks where nodes = chunks and edges = semantic relationships. Queries use both vector similarity AND graph traversal, discovering indirect connections standard RAG misses.

Use standard RAG for fact retrieval, GraphRAG for relationship questions, hybrid for comprehensive retrieval. Mastra provides GraphRAG class, createGraph(), and createGraphRAGTool().

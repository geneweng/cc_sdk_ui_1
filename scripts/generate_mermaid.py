#!/usr/bin/env python3
"""
Claude Code SDK integration script for generating Mermaid diagrams from GitHub repositories.
This script is called by the Next.js API route to generate AI-powered architecture diagrams.
"""

import asyncio
import json
import sys
import os
from typing import Optional, Dict, Any

async def generate_mermaid_diagram(repo_url: str, analysis_type: str = "architecture") -> Dict[str, Any]:
    """
    Generate a Mermaid architecture diagram for a given GitHub repository.

    Args:
        repo_url: GitHub repository URL
        analysis_type: Type of analysis ('architecture', 'dependencies', 'components')

    Returns:
        Dictionary with success status, mermaid code, and metadata
    """
    try:
        # Import Claude Code SDK
        from claude_code_sdk import query

        # Construct prompt for Claude Code SDK
        prompt = f"""Analyze the GitHub repository at {repo_url} and generate a Mermaid architecture diagram.

Please:
1. Examine the repository structure and code
2. Identify main components and their relationships
3. Generate a comprehensive Mermaid diagram showing:
   - Application architecture
   - Component relationships
   - Data flow
   - Dependencies

Focus on {analysis_type} visualization.
Return ONLY the Mermaid diagram code in markdown code blocks."""

        # Query Claude Code SDK
        response_content = ""
        async for message in query(prompt=prompt):
            # Extract content from message object
            if hasattr(message, 'content'):
                response_content += str(message.content)
            else:
                response_content += str(message)

        # Extract Mermaid code from response
        mermaid_code = extract_mermaid_from_response(response_content)

        if not mermaid_code:
            # Fallback if no mermaid code blocks found
            mermaid_code = response_content.strip()

        result = {
            "success": True,
            "mermaidCode": mermaid_code,
            "metadata": {
                "processingTime": 0,  # Will be calculated by API route
                "tokensUsed": len(response_content),
                "requestId": f"claude-{hash(repo_url) % 1000000}",
                "analysisType": analysis_type
            }
        }

        return result

    except ImportError as e:
        return {
            "success": False,
            "error": f"Claude Code SDK not available: {str(e)}. Please ensure it's installed: pip install claude-code-sdk"
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Error generating diagram: {str(e)}"
        }

def extract_mermaid_from_response(response: str) -> Optional[str]:
    """Extract Mermaid diagram code from Claude's response."""
    # Look for mermaid code blocks
    if "```mermaid" in response:
        start = response.find("```mermaid") + len("```mermaid")
        end = response.find("```", start)
        if end != -1:
            return response[start:end].strip()

    # Look for other code block formats
    if "```" in response:
        # Find first code block and assume it's mermaid
        start = response.find("```")
        start = response.find("\n", start) + 1  # Skip the ``` line
        end = response.find("```", start)
        if end != -1:
            return response[start:end].strip()

    return None

async def main():
    """Main function to handle command line arguments and execute the diagram generation."""
    if len(sys.argv) < 2:
        result = {
            "success": False,
            "error": "Repository URL required as first argument"
        }
        print(json.dumps(result))
        return

    repo_url = sys.argv[1]
    analysis_type = sys.argv[2] if len(sys.argv) > 2 else "architecture"

    result = await generate_mermaid_diagram(repo_url, analysis_type)
    print(json.dumps(result))

if __name__ == "__main__":
    asyncio.run(main())
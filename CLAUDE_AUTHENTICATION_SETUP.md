# Claude Code SDK Authentication Setup

## 🔐 Authenticate with Claude.ai Pro Subscription

Your Claude.ai Pro subscription can be used with the Claude Code SDK, just like the CLI.

### ✅ Prerequisites

1. **Claude.ai Pro Subscription** - Active Pro or Max plan
2. **Python 3.10+** - Required for Claude Code SDK
3. **Claude CLI** - Already installed (version 1.0.120)

### 🚀 Setup Steps

#### 1. Authenticate Claude CLI (if not already done)

```bash
# Login with your Claude.ai Pro credentials
claude login

# Follow the prompts and use your Pro subscription credentials
# Do NOT add API keys during this process
```

#### 2. Install Claude Code SDK

```bash
# Install the Python SDK
pip install claude-code-sdk

# Or if using pip3
pip3 install claude-code-sdk
```

#### 3. Test Authentication

```bash
# Test if Claude CLI is working
claude "Hello, this is a test message"

# If successful, the SDK should also work
```

### 🔧 Update the Project to Use Real Claude SDK

Replace the simulated implementation in `/src/app/api/generate-mermaid/route.ts`:

```typescript
// Real Claude Code SDK implementation
const pythonScript = `
import asyncio
import json
from claude_code_sdk import query

async def generate_mermaid_diagram():
    try:
        repo_url = "${repoUrl}"
        analysis_type = "${analysisType}"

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

        response_content = ""
        async for message in query(prompt):
            response_content += message

        # Extract Mermaid code from response
        if "\\`\\`\\`mermaid" in response_content:
            start = response_content.find("\\`\\`\\`mermaid") + len("\\`\\`\\`mermaid")
            end = response_content.find("\\`\\`\\`", start)
            mermaid_code = response_content[start:end].strip()
        else:
            mermaid_code = response_content.strip()

        result = {
            "success": True,
            "mermaidCode": mermaid_code,
            "metadata": {
                "processingTime": 0,
                "tokensUsed": len(response_content),
                "requestId": "claude-" + str(hash(repo_url))
            }
        }

        print(json.dumps(result))

    except Exception as e:
        error_result = {
            "success": False,
            "error": str(e)
        }
        print(json.dumps(error_result))

if __name__ == "__main__":
    asyncio.run(generate_mermaid_diagram())
`;
```

### 📊 Usage Limits with Pro Subscription

**Pro Plan ($20/month)**:
- ~45 messages every 5 hours
- ~10-40 Claude Code prompts every 5 hours
- 40-80 hours of Sonnet 4 weekly
- Best for small repositories (<1,000 lines)

**Max Plans**:
- Max 5x ($100/month): ~225 messages / ~50-200 prompts every 5 hours
- Max 20x ($200/month): ~900 messages / ~200-800 prompts every 5 hours
- Access to both Sonnet 4 and Opus 4

### 🔍 Troubleshooting

#### Authentication Issues

```bash
# If authentication fails, logout and login again
claude logout
claude login

# Use only Pro subscription credentials
# Avoid adding API keys during login
```

#### Python Version Issues

```bash
# Check Python version (must be 3.10+)
python3 --version

# If too old, upgrade Python or use pyenv
```

#### SDK Installation Issues

```bash
# Try installing with specific Python version
python3.10 -m pip install claude-code-sdk

# Or use virtual environment
python3 -m venv claude_env
source claude_env/bin/activate
pip install claude-code-sdk
```

### ✅ Verification

Once set up, your application will:
1. ✅ Use real Claude Code SDK instead of simulated responses
2. ✅ Authenticate with your Pro subscription
3. ✅ Generate actual AI-powered Mermaid diagrams
4. ✅ Analyze real GitHub repositories

### 🚨 Important Notes

- **No API Key Required** - Uses your Pro subscription
- **Subscription Limits Apply** - Monitor your usage
- **Real AI Analysis** - Will provide genuine repository insights
- **Better Diagrams** - More accurate and detailed than simulated ones

Your Claude.ai Pro subscription provides full access to Claude Code SDK capabilities!
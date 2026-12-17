# Agent Runtimes & Known Model Providers (`doc/vendors.md`)

#### status: canonical external ecosystem & local helper index
#### master jump table: [`doc/agent-jump-table.md`](agent-jump-table.md)
#### ai guardrails: [`doc/suggested/llm-guardrails.md`](suggested/llm-guardrails.md)
#### epistemic critique: [`doc/prompts/self-critical-agent.md`](prompts/self-critical-agent.md)
#### license: GNU General Public License Version 3 ([`LICENSE`](../LICENSE) — Free Software)

---

## 1. Local Agent Runtime Helpers (`sh/`)

Repository-local OS setup and permission-repair helpers live under `sh/<runtime>/`:

| Runtime Folder | Helper Script(s) | Purpose |
| :--- | :--- | :--- |
| **`sh/open-ai/`** | [`sh/open-ai/fix_codex_access.cmd`](../sh/open-ai/fix_codex_access.cmd), [`sh/open-ai/fix_codex_access.ps1`](../sh/open-ai/fix_codex_access.ps1) | Windows ACL & sandbox access diagnostics/repair for OpenAI Codex (`CodexSandboxUsers`, `CodexOffline`, `CodexOnline`). |
| **`sh/cursor/`** | — | Reserved local helper folder for Cursor runtime scripts. |
| **`sh/freebuff/`** | — | Reserved local helper folder for Freebuff runtime scripts. |
| **`sh/gemini/`** | — | Reserved local helper folder for Google Gemini / Antigravity runtime scripts. |

---

## 2. Agent Runtimes (CLIs, IDEs & Coding Agents)

Every runtime below reads [`AGENTS.md`](../AGENTS.md) (or its tool-specific rules file seeded from [`doc/prompts/self-critical-agent.md`](prompts/self-critical-agent.md)):

| Runtime | Primary Site / Docs | Source / GitHub Repository | Notes |
| :--- | :--- | :--- | :--- |
| **OpenAI Codex CLI** | [openai.com/codex](https://openai.com/codex) | [github.com/openai/codex](https://github.com/openai/codex) | Terminal coding agent + [codex-action](https://github.com/openai/codex-action); Windows ACL helpers in `sh/open-ai/`. |
| **Google Antigravity (IDE & CLI)** | [antigravity.google](https://antigravity.google) ([CLI reference](https://antigravity.google/docs/cli/reference)) | [github.com/google-antigravity/antigravity-cli](https://github.com/google-antigravity/antigravity-cli) | Agentic IDE, CLI, and multi-agent runtime; helpers in `sh/gemini/`. |
| **Google Gemini CLI** | [geminicli.com](https://geminicli.com) | [github.com/google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli) | Open-source terminal Gemini agent (enterprise Gemini Code Assist & CLI workflows). |
| **Cursor** | [cursor.com](https://cursor.com) | [github.com/getcursor](https://github.com/getcursor) | AI-native VS Code fork & background agents; helpers in `sh/cursor/`. |
| **Freebuff** | [freebuff.com](https://freebuff.com) | — | Ad-supported terminal coding agent (`npm install -g freebuff`); helpers in `sh/freebuff/`. |
| **Claude Code (Anthropic)** | [docs.anthropic.com (Claude Code)](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview) | [github.com/anthropics/claude-code](https://github.com/anthropics/claude-code) | Anthropic terminal & IDE coding agent. |
| **Windsurf (Codeium / Cognition)** | [windsurf.com](https://windsurf.com) | [github.com/Exafunction](https://github.com/Exafunction) | Agentic IDE & Cascade workflows. |
| **GitHub Copilot CLI** | [docs.github.com (Copilot CLI)](https://docs.github.com/en/copilot/get-started/cli-quickstart) | [github.com/github/copilot-cli](https://github.com/github/copilot-cli) | GitHub terminal coding agent & IDE assistant. |
| **Cline** | [cline.bot](https://cline.bot) ([docs](https://docs.cline.bot)) | [github.com/cline/cline](https://github.com/cline/cline) | Open-source IDE coding agent supporting BYO API & local models. |
| **Roo Code / Roomote** | [roomote.dev](https://roomote.dev) | [github.com/RooCodeInc/Roo-Code](https://github.com/RooCodeInc/Roo-Code) | Roo Code (archived VS Code fork) and Roomote successor. |
| **OpenCode** | [opencode.ai](https://opencode.ai) | [github.com/opencode-ai/opencode](https://github.com/opencode-ai/opencode) | Open-source provider-agnostic terminal coding agent. |
| **Aider** | [aider.chat](https://aider.chat) | [github.com/Aider-AI/aider](https://github.com/Aider-AI/aider) | Git-native CLI pair programmer for frontier and local LLMs. |
| **Goose (Block / AAIF)** | [goose-docs.ai](https://goose-docs.ai) | [github.com/aaif-goose/goose](https://github.com/aaif-goose/goose) | Open-source extensible CLI & desktop engineering agent. |
| **Amp (Sourcegraph)** | [ampcode.com](https://ampcode.com) | [github.com/ampcode](https://github.com/ampcode) | Autonomous coding agent & codebase search environment. |
| **Zed** | [zed.dev](https://zed.dev) | [github.com/zed-industries/zed](https://github.com/zed-industries/zed) | High-speed Rust editor with integrated ACP/agent threads. |
| **Qwen Code** | [qwen.ai](https://qwen.ai) | [github.com/QwenLM/qwen-code](https://github.com/QwenLM/qwen-code) | Open-source CLI coding agent for Qwen Coder & OpenAI-compatible APIs. |

---

## 3. Known Model Providers

### A. Frontier & Cloud Model Providers

| Provider | Model Families | Portal / API Docs | Notes |
| :--- | :--- | :--- | :--- |
| **Google DeepMind / Google AI** | Gemini | [deepmind.google](https://deepmind.google) \| [ai.google.dev](https://ai.google.dev) | Gemini API, Google AI Studio, Vertex AI (`cloud.google.com/vertex-ai`). |
| **OpenAI** | GPT, o-series, Codex | [openai.com](https://openai.com) \| [platform.openai.com](https://platform.openai.com) | Responses/Chat APIs and Codex agent models. |
| **Anthropic** | Claude | [anthropic.com](https://www.anthropic.com) \| [docs.anthropic.com](https://docs.anthropic.com) | Claude Messages API & Bedrock/Vertex partner endpoints. |
| **DeepSeek** | DeepSeek-V3, DeepSeek-R1 | [deepseek.com](https://www.deepseek.com) \| [platform.deepseek.com](https://platform.deepseek.com) | Open-weights frontier & API models; see [`llm-guardrails.md`](suggested/llm-guardrails.md). |
| **Alibaba / Qwen** | Qwen, Qwen-Coder | [qwenlm.ai](https://qwenlm.ai) \| [qwen.ai](https://qwen.ai) | Open-weights & Alibaba Cloud Model Studio endpoints. |
| **Meta** | Llama | [llama.com](https://llama.com) \| [github.com/meta-llama](https://github.com/meta-llama) | Open-weights foundation models. |
| **Mistral AI** | Mistral, Codestral, Devstral | [mistral.ai](https://mistral.ai) \| [docs.mistral.ai](https://docs.mistral.ai) | Frontier, coding, and open-weights models. |
| **xAI** | Grok | [x.ai](https://x.ai) \| [docs.x.ai](https://docs.x.ai) | Grok API and coding models. |
| **Z.ai (Zhipu AI)** | GLM | [z.ai](https://z.ai) | GLM frontier & open-weights coding models. |
| **Moonshot AI** | Kimi | [moonshot.ai](https://www.moonshot.ai) \| [kimi.ai](https://www.kimi.ai) | Kimi API and open-weights coding/agent models. |
| **MiniMax** | MiniMax | [minimax.io](https://www.minimax.io) | Frontier text and coding models. |
| **Cohere** | Command | [cohere.com](https://cohere.com) \| [docs.cohere.com](https://docs.cohere.com) | Enterprise & multilingual models. |

### B. Multi-Provider Routers, Cloud Hosts & Local Open-Weights Runtimes

| Platform / Engine | Kind | URL / Repository | Role |
| :--- | :--- | :--- | :--- |
| **Hugging Face** | Model Hub & Inference | [huggingface.co](https://huggingface.co) | Canonical open-weights model registry (`GGUF`, `safetensors`). |
| **OpenRouter** | Multi-Provider Router | [openrouter.ai](https://openrouter.ai) | Unified OpenAI-compatible API across providers. |
| **Together AI** | Cloud Inference | [together.ai](https://www.together.ai) | Hosted open-weights inference & fine-tuning. |
| **Groq** | Cloud Inference | [groq.com](https://groq.com) | Low-latency LPU inference for open-weights models. |
| **Ollama** | Local Runner | [ollama.com](https://ollama.com) \| [github.com/ollama/ollama](https://github.com/ollama/ollama) | Local open-weights runner & OpenAI-compatible server. |
| **llama.cpp** | Local Engine (C/C++) | [github.com/ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp) | Reference local CPU/GPU GGUF inference engine & `llama-server`. |
| **vLLM** | Local / Cluster Engine | [docs.vllm.ai](https://docs.vllm.ai) \| [github.com/vllm-project/vllm](https://github.com/vllm-project/vllm) | High-throughput OpenAI-compatible GPU serving. |
| **LM Studio** | Local Desktop Runner | [lmstudio.ai](https://lmstudio.ai) | Local GUI/headless GGUF & MLX runner. |

---

## 4. Using `lib-agent` Across Runtimes

- Stamp [`res/template/AGENTS.md`](../res/template/AGENTS.md) into any repository with `.\local\sh\agent-init.cmd <target-project-dir>` (POSIX: `./local/sh/agent-init.sh <target-project-dir>`).
- Load the compressed token-packed ruleset with `.\local\sh\agent-fastpass.cmd +bundle` before editing code or running builds.
- Enforce [`doc/prompts/self-critical-agent.md`](prompts/self-critical-agent.md) and [`doc/suggested/llm-guardrails.md`](suggested/llm-guardrails.md) uniformly regardless of which runtime or model provider executes the task.

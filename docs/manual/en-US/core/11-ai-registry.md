## 11. AI Registry

Batata includes a comprehensive AI-native registry for managing AI capabilities across the platform. The AI Registry supports Skills, Prompts, Agents, Agent Specifications, and MCP Servers, along with a built-in Copilot configuration.

### 11.1 Skill Management

![Skill list](../../../assets/demo-batata-skills.png)

_Skill list._

![Manual skill creation](../../../assets/demo-batata-skill-new.png)

_Manual skill creation._

![AI skill generation](../../../assets/demo-batata-skill-new-ai.png)

_AI skill generation._

**Path:** Sidebar > AI Registry > Skills

Skills are reusable AI capability packages that can be versioned, published, and shared across the platform.

**Statistics Cards:**
Two statistics cards at the top: Total Skills and Online Skills.

**Skill List:**

- View all registered skills as a card grid
- Filter by scope (public/private)
- Sort by download count
- Search by skill name
- Batch select and delete skills

**Create Skill:**

Click "Create Skill" to open the skill editor. Fill in the skill metadata including name, description, labels, and business tags. Skills support a draft workflow — create a draft, submit for review, then publish.

**Upload Skill:**

Click "Upload Skill" to upload a skill package file directly.

**Skill Details:**

- View skill metadata (name, scope, labels, business tags)
- Browse version history
- Download specific versions
- Manage skill lifecycle: online/offline, publish, scope changes

**Skill Publishing Workflow:**

1. **Create Draft** — Start with a draft version of the skill
2. **Submit for Review** — Submit the draft for approval
3. **Publish** — Approve and publish the skill (admin can force publish)
4. **Online/Offline** — Control skill availability without deleting

### 11.2 Prompt Management

![Prompt list](../../../assets/demo-batata-prompts.png)

_Prompt list._

![Create prompt](../../../assets/demo-batata-prompt-new.png)

_Create prompt._

**Path:** Sidebar > AI Registry > Prompts

Prompts are versioned prompt templates with governance support for AI applications.

**Prompt List:**

- View all prompts as a card grid
- Search by prompt key (fuzzy or exact mode)
- Batch select and delete prompts

**Create Prompt:**

Click "Create Prompt" to open the prompt editor. Provide the prompt key, version, description, commit message, business tags, and template content; variables in the template are detected and listed automatically.

**Prompt Details:**

- View prompt metadata and content
- Browse version history
- View governance information
- Manage prompt lifecycle

**Prompt Publishing Workflow:**

1. **Create Draft** — Start with a draft version
2. **Submit for Review** — Submit for approval
3. **Publish** — Approve and publish (admin can force publish)
4. **Online/Offline** — Control prompt availability
5. **Update Metadata** — Update description, labels, and business tags independently

### 11.3 Agent Management

![Agent list](../../../assets/demo-batata-agents.png)

_Agent list._

![Create agent (A2A fields)](../../../assets/demo-batata-agent-new.png)

_Create agent (A2A fields)._

**Path:** Sidebar > AI Registry > Agents

Agents are A2A (Agent-to-Agent) agent definitions with a service endpoint, protocol version, capabilities, input/output modes, and a skill list.

**Agent List:**

- Card grid of all registered agents showing the name, URL, health status, description, skill count, transport, and version
- Search by name
- Each card offers edit and delete actions

**Create Agent:**

| Field               | Description                                               |
| ------------------- | --------------------------------------------------------- |
| Agent Name          | Unique name identifier                                    |
| Display Name        | Name shown in the console                                 |
| Version             | Agent version (e.g. 1.0.0)                                |
| URL                 | Agent service endpoint (required)                         |
| Protocol Version    | A2A protocol version                                      |
| Preferred Transport | Transport to use (optional, server default if empty)      |
| Description         | Purpose of the agent                                      |
| Enabled             | Whether the agent is enabled                              |
| Capabilities        | Capability toggles                                        |
| Input/Output Modes  | Supported input and output content types                  |
| Skills              | Skill name, description, and proficiency; add/remove rows |
| Provider            | Organization, URL, documentation URL, and icon URL        |
| Tags                | Tags for classification and search                        |

**Agent Details:**

- View agent configuration and metadata
- Edit agent settings
- Delete agent

### 11.4 Agent Specification Management

![AgentSpec list](../../../assets/demo-batata-agentspecs.png)

_AgentSpec list._

**Path:** Sidebar > AI Registry > Agent Specs

Agent Specifications (AgentSpecs) are reusable agent configuration templates that can be versioned, published, and shared — similar to Skills but for agent definitions.

**AgentSpec List:**

- View all agent specs as a card grid
- Filter by scope (public/private)
- Sort by download count
- Search by spec name
- Batch select and delete specs

**Create AgentSpec:**

Click "Create Agent Spec" to open the editor, or "Upload Agent Spec" to upload a spec package file.

**AgentSpec Details:**

- View spec metadata and version history
- Download specific versions
- Manage lifecycle: online/offline, publish, scope changes

**AgentSpec Publishing Workflow:**

1. **Create Draft** — Start with a draft
2. **Submit for Review** — Submit for approval
3. **Publish** — Approve and publish (admin can force publish)
4. **Online/Offline** — Control availability

### 11.5 MCP Server Management

![MCP server list](../../../assets/demo-batata-mcp.png)

_MCP server list._

![Create MCP server](../../../assets/demo-batata-mcp-new.png)

_Create MCP server._

**Path:** Sidebar > AI Registry > MCP Servers

MCP (Model Context Protocol) is a tool registration protocol for AI/LLM applications.

**MCP Server List:**

- Card grid of all registered MCP servers with pagination (12 / 24 / 48 per page)
- Fuzzy or exact search and batch delete
- The footer shows the total number of matching servers

**Create MCP Server:**

| Field       | Description                                                                            |
| ----------- | -------------------------------------------------------------------------------------- |
| Server Name | MCP server name                                                                        |
| Protocol    | MCP SSE / MCP Streamable HTTP / STDIO / HTTP / Dubbo                                   |
| Description | Purpose of the server                                                                  |
| Base URL    | Service endpoint address                                                               |
| Path        | Endpoint path (e.g. `/mcp`)                                                            |
| Auth Token  | Optional; sent as the `Authorization` header when provided                             |
| Tool List   | Add tools in the tool manager, import from an endpoint, or import from an OpenAPI spec |

**MCP Server Details:**

- View server metadata
- Browse available tools
- View tool input/output schemas

**Import Features:**

- Import tool definitions from existing MCP servers
- Import from MCP Registry (search and select servers from the registry)
- Import from OpenAPI specification
- Validate import data
- Batch import

### 11.6 Copilot Settings

![Copilot settings](../../../assets/demo-batata-copilot-settings.png)

_Copilot settings._

**Path:** Bottom of the sidebar > Copilot AI (a standalone entry, not part of the AI Registry group)

Configure the built-in AI Copilot that assists with skill and prompt optimization.

**LLM Configuration:**

| Field    | Description                                                       |
| -------- | ----------------------------------------------------------------- |
| API Key  | API key for your LLM provider (e.g., DashScope, OpenAI, DeepSeek) |
| Model    | LLM model selection (e.g., qwen-plus, qwen-turbo, gpt-4, etc.)    |
| Base URL | Custom LLM endpoint URL (optional, uses provider default)         |

**Studio Configuration:**

| Field          | Description                                            |
| -------------- | ------------------------------------------------------ |
| Studio URL     | External AI studio URL for advanced editing (optional) |
| Studio Project | Associated Studio project identifier (optional)        |

---

**Control reference:**

| Screen           | Control                                       | Action                                                           |
| ---------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| Agent editor     | Add Skill                                     | Append an empty skill row to the agent form.                     |
| Agent editor     | Remove Skill                                  | Remove the selected skill row from the agent form.               |
| Agent list       | Create Agent                                  | Open the new-agent editor.                                       |
| AgentSpec detail | Edit Draft                                    | Open the draft editor for the current AgentSpec.                 |
| AgentSpec list   | Create AgentSpec                              | Open the new AgentSpec editor.                                   |
| AgentSpec list   | Upload AgentSpec                              | Open the dialog to import an AgentSpec file.                     |
| MCP server list  | Add MCP Server / Create your first MCP Server | Open the new MCP server form.                                    |
| Prompt detail    | AI Optimize                                   | Open the AI optimization dialog for the prompt.                  |
| Prompt detail    | Debug                                         | Show or hide the prompt debug panel.                             |
| Prompt detail    | Publish Version                               | Open the prompt editor to publish a new version.                 |
| Prompt detail    | Bind Label                                    | Open the dialog to bind labels to the prompt.                    |
| Prompt list      | Create Prompt                                 | Open the new prompt editor.                                      |
| Prompt list      | Fuzzy Search                                  | Switch prompt search to fuzzy matching.                          |
| Prompt list      | Exact Search                                  | Switch prompt search to exact matching.                          |
| Skill detail     | Edit Draft                                    | Open the draft editor for the current skill.                     |
| Skill detail     | AI Optimize                                   | Open the AI optimization dialog for the skill.                   |
| Skill editor     | Manual Create                                 | Switch to the manual authoring tab.                              |
| Skill editor     | AI Generate                                   | Switch to the AI generation tab.                                 |
| Skill editor     | Stop                                          | Abort the in-progress generation stream.                         |
| Skill editor     | Create as Draft                               | Save the generated skill as a draft.                             |
| Skill editor     | Regenerate                                    | Start a new generation using the current background information. |

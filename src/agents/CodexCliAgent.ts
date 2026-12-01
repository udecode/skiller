import * as path from 'path';
import { promises as fs } from 'fs';
import { parse as parseTOML, stringify } from '@iarna/toml';
import { IAgent, IAgentConfig } from './IAgent';
import { writeGeneratedFile } from '../core/FileSystemUtils';
import { DEFAULT_RULES_FILENAME } from '../constants';
import { getAgentDisplayName, getAgentSkillsPath } from './catalog';

interface McpServer {
  command?: string;
  url?: string;
  args?: string[];
  env?: Record<string, string>;
  http_headers?: Record<string, string>;
  headers?: Record<string, string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

interface CodexCliConfig {
  mcp_servers?: Record<string, McpServer>;
}

interface SkillerMcp {
  mcpServers?: Record<string, McpServer>;
}

/**
 * OpenAI Codex CLI agent adapter.
 */
export class CodexCliAgent implements IAgent {
  getIdentifier(): string {
    return 'codex';
  }

  getName(): string {
    return getAgentDisplayName('codex');
  }

  async applySkillerConfig(
    _concatenatedRules: string,
    projectRoot: string,
    skillerMcpJson: SkillerMcp | null,
    agentConfig?: IAgentConfig,
    _backup?: boolean,
    _ruleFiles?: { path: string; content: string }[],
    _skillerDir?: string,
    _mergeStrategy?: 'all' | 'cursor',
  ): Promise<void> {
    void _backup;
    void _ruleFiles;
    void _skillerDir;
    void _mergeStrategy;
    // Use proper path resolution from getDefaultOutputPath and agentConfig
    const defaults = this.getDefaultOutputPath(projectRoot);
    const mcpEnabled = agentConfig?.mcp?.enabled ?? true;
    if (mcpEnabled && skillerMcpJson) {
      // Apply MCP server filtering and transformation
      const { filterMcpConfigForAgent } = await import('../mcp/capabilities');
      const filteredMcpConfig = filterMcpConfigForAgent(
        skillerMcpJson as Record<string, unknown>,
        this,
      );

      if (!filteredMcpConfig) {
        return; // No compatible servers found
      }

      const filteredSkillerMcpJson = filteredMcpConfig as {
        mcpServers: Record<string, McpServer>;
      };

      // Determine the config file path using proper precedence
      const configPath = agentConfig?.outputPathConfig ?? defaults.config;

      // Ensure the parent directory exists
      await fs.mkdir(path.dirname(configPath), { recursive: true });

      // Get the merge strategy
      const strategy = agentConfig?.mcp?.strategy ?? 'merge';

      // Extract MCP servers from filtered skiller config
      const skillerServers = filteredSkillerMcpJson.mcpServers || {};

      // Read existing TOML config if it exists
      let existingConfig: CodexCliConfig = {};
      try {
        const existingContent = await fs.readFile(configPath, 'utf8');
        existingConfig = parseTOML(existingContent);
      } catch {
        // File doesn't exist or can't be parsed, use empty config
      }

      // Create the updated config
      const updatedConfig: CodexCliConfig = { ...existingConfig };

      // Initialize mcp_servers if it doesn't exist
      if (!updatedConfig.mcp_servers) {
        updatedConfig.mcp_servers = {};
      }

      if (strategy === 'overwrite') {
        // For overwrite strategy, replace the entire mcp_servers section
        updatedConfig.mcp_servers = {};
      }

      // Add the skiller servers
      for (const [serverName, serverConfig] of Object.entries(skillerServers)) {
        const mcpServer: McpServer = {};

        if (serverConfig.url) {
          mcpServer.url = serverConfig.url;
          const httpHeaders = serverConfig.http_headers ?? serverConfig.headers;
          if (httpHeaders) {
            mcpServer.http_headers = httpHeaders;
          }
        } else if (serverConfig.command) {
          mcpServer.command = serverConfig.command;
          if (serverConfig.args) {
            mcpServer.args = serverConfig.args;
          }
          // Format env as an inline table
          if (serverConfig.env) {
            mcpServer.env = serverConfig.env;
          }
          if (serverConfig.headers) {
            mcpServer.headers = serverConfig.headers;
          }
        }

        if (updatedConfig.mcp_servers) {
          updatedConfig.mcp_servers[serverName] = mcpServer;
        }
      }

      // Convert to TOML using structured objects
      const finalConfig = { ...updatedConfig };

      // @iarna/toml should handle the formatting properly
      const tomlContent = stringify(finalConfig);

      await writeGeneratedFile(configPath, tomlContent);
    }
  }

  getDefaultOutputPath(projectRoot: string): Record<string, string> {
    return {
      instructions: path.join(projectRoot, DEFAULT_RULES_FILENAME),
      config: path.join(projectRoot, '.codex', 'config.toml'),
    };
  }

  supportsMcpStdio(): boolean {
    return true;
  }

  supportsMcpRemote(): boolean {
    return true;
  }

  supportsNativeSkills(): boolean {
    return true;
  }

  getSkillsPath(projectRoot: string): string | null {
    return getAgentSkillsPath('codex', projectRoot);
  }
}

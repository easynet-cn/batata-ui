/**
 * OpenAPI / Swagger -> MCP toolSpecification conversion.
 * Ported from nacos/console-ui-next/src/utils/openapi/{parseOpenApi,swagger2Tools}.ts
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- OpenAPI documents are dynamically shaped, matching upstream parser */
import * as YAML from 'yaml'
import type { McpSecurityScheme, McpTool, McpToolMeta } from '@/types/mcp'

type AnyRecord = Record<string, any>

export interface OpenApiParseResult {
  tools: McpTool[]
  toolsMeta: Record<string, McpToolMeta>
  securitySchemes: McpSecurityScheme[]
}

interface ToolArg {
  name: string
  description: string
  type?: string
  required: boolean
  position: string
  schema?: AnyRecord
  enum?: unknown[]
  items?: unknown
  properties?: AnyRecord
}

interface RawTool {
  name: string
  description: string
  args: ToolArg[]
  requestTemplate: AnyRecord
  responseTemplate: AnyRecord
  outputSchema?: AnyRecord
}

const JSON_SCHEMA_COPY_KEYS = [
  'type',
  'description',
  'default',
  'enum',
  'format',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'minLength',
  'maxLength',
  'pattern',
  'minItems',
  'maxItems',
  'uniqueItems',
  'nullable',
  'additionalProperties',
  'oneOf',
  'anyOf',
] as const

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function resolveRefs(obj: any, root: any, visited: Set<string> = new Set()): any {
  if (!obj || typeof obj !== 'object') return obj
  if (Array.isArray(obj)) return obj.map((item) => resolveRefs(item, root, visited))

  if (typeof obj.$ref === 'string') {
    const refPath: string = obj.$ref
    if (visited.has(refPath)) return { error: 'Circular reference detected' }
    if (refPath.startsWith('#/')) {
      let refObj: any = root
      for (const part of refPath.substring(2).split('/')) {
        if (refObj && typeof refObj === 'object' && refObj[part] !== undefined) {
          refObj = refObj[part]
        } else {
          return obj
        }
      }
      const nextVisited = new Set(visited)
      nextVisited.add(refPath)
      return resolveRefs(refObj, root, nextVisited)
    }
    return obj
  }

  const result: AnyRecord = {}
  for (const [key, value] of Object.entries(obj)) {
    result[key] = resolveRefs(value, root, visited)
  }
  return result
}

/** Minimal Swagger 2.0 -> OpenAPI 3.x normalization (no external converter needed). */
function convertSwagger2(doc: AnyRecord): AnyRecord {
  const components: AnyRecord = {}
  if (doc.definitions) components.schemas = doc.definitions
  if (doc.securityDefinitions) components.securitySchemes = doc.securityDefinitions
  if (doc.parameters) components.parameters = doc.parameters
  if (doc.responses) components.responses = doc.responses

  const paths: AnyRecord = {}
  for (const [path, pathItem] of Object.entries<AnyRecord>(doc.paths || {})) {
    const converted: AnyRecord = {}
    for (const [method, operation] of Object.entries<AnyRecord>(pathItem)) {
      if (!['get', 'post', 'put', 'delete', 'patch', 'options', 'head', 'trace'].includes(method)) {
        converted[method] = operation
        continue
      }
      const op = { ...operation }
      const bodyParam = (op.parameters || []).find((p: AnyRecord) => p.in === 'body')
      if (bodyParam?.schema) {
        op.requestBody = {
          content: {
            'application/json': { schema: bodyParam.schema },
          },
          required: bodyParam.required,
        }
        op.parameters = op.parameters.filter((p: AnyRecord) => p.in !== 'body')
      }
      if (op.responses) {
        const nextResponses: AnyRecord = {}
        for (const [code, resp] of Object.entries<AnyRecord>(op.responses)) {
          if (resp.schema) {
            nextResponses[code] = {
              ...resp,
              content: { 'application/json': { schema: resp.schema } },
            }
            delete nextResponses[code].schema
          } else {
            nextResponses[code] = resp
          }
        }
        op.responses = nextResponses
      }
      converted[method] = op
    }
    paths[path] = converted
  }

  const scheme = doc.schemes?.[0] || 'https'
  const host = doc.host || 'localhost'
  const basePath = doc.basePath || ''
  return {
    openapi: '3.0.0',
    info: doc.info || { title: 'Swagger API', version: '1.0.0' },
    servers: [{ url: `${scheme}://${host}${basePath}` }],
    paths,
    components,
    security: doc.security,
  }
}

/** Parse OpenAPI 3.x or Swagger 2.0 content in JSON or YAML. */
export function parseOpenAPI(content: string): AnyRecord {
  let parsed: any
  try {
    parsed = JSON.parse(content)
  } catch {
    try {
      parsed = YAML.parse(content)
    } catch {
      throw new Error('Invalid JSON/YAML format')
    }
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON/YAML format')

  parsed = resolveRefs(parsed, parsed)
  if (parsed.swagger) return convertSwagger2(parsed)
  if (parsed.openapi) return parsed
  throw new Error('File format invalid: not a valid OpenAPI or Swagger document')
}

function mergeSchema(target: AnyRecord, source: AnyRecord) {
  for (const [key, value] of Object.entries(source)) {
    if (key === 'properties' && value && typeof value === 'object') {
      target.properties = { ...(target.properties || {}), ...value }
    } else if (key === 'required' && Array.isArray(value)) {
      target.required = Array.from(new Set([...(target.required || []), ...value]))
    } else if (target[key] === undefined) {
      target[key] = value
    }
  }
}

function normalizeSchema(schema: any): AnyRecord {
  if (!schema || typeof schema !== 'object') return { type: 'string' }
  const result: AnyRecord = {}
  if (Array.isArray(schema.allOf)) {
    for (const item of schema.allOf) mergeSchema(result, normalizeSchema(item))
  }
  for (const key of JSON_SCHEMA_COPY_KEYS) {
    if (schema[key] !== undefined) result[key] = cloneValue(schema[key])
  }
  if (schema.properties && typeof schema.properties === 'object') {
    result.properties = {}
    for (const [name, propSchema] of Object.entries(schema.properties)) {
      result.properties[name] = normalizeSchema(propSchema)
    }
  }
  if (schema.items) result.items = normalizeSchema(schema.items)
  if (Array.isArray(schema.required)) result.required = [...schema.required]
  if (!result.type) {
    if (result.properties) result.type = 'object'
    else if (result.items) result.type = 'array'
    else result.type = 'string'
  }
  return result
}

function findSuccessResponse(operation: AnyRecord): AnyRecord | null {
  if (!operation.responses) return null
  for (const [code, response] of Object.entries<AnyRecord>(operation.responses)) {
    if (code.startsWith('2') && response) return response
  }
  return null
}

function createOutputSchema(operation: AnyRecord): AnyRecord | undefined {
  const success = findSuccessResponse(operation)
  if (!success?.content) return undefined
  for (const mediaType of Object.values<AnyRecord>(success.content)) {
    if (mediaType?.schema) return normalizeSchema(mediaType.schema)
  }
  return undefined
}

function applySchemaToArg(arg: ToolArg, schema: any) {
  const normalized = normalizeSchema(schema)
  arg.schema = normalized
  arg.type = normalized.type
  if (!arg.description && normalized.description) arg.description = normalized.description
  if (Array.isArray(normalized.enum)) arg.enum = normalized.enum
  if (normalized.items) arg.items = normalized.items
  if (normalized.properties) arg.properties = normalized.properties
}

function createRequestTemplate(
  path: string,
  method: string,
  operation: AnyRecord,
  servers?: AnyRecord[],
): AnyRecord {
  const serverUrl =
    typeof servers?.[0]?.url === 'string' ? servers[0].url.trim().replace(/\/+$/, '') : ''
  const normalizedPath = `/${path}`.replace(/\/{2,}/g, '/').replace(/^\/+/, '/')
  const headers: Array<{ key: string; value: string }> = []
  if (operation.requestBody?.content) {
    for (const contentType of Object.keys(operation.requestBody.content)) {
      headers.push({ key: 'Content-Type', value: contentType })
      break
    }
  }
  const template: AnyRecord = {
    url: serverUrl + normalizedPath,
    method: method.toUpperCase(),
    headers,
  }
  if (operation.security?.length > 0) {
    for (const req of operation.security) {
      for (const name of Object.keys(req)) {
        template.security = { id: name }
        break
      }
      break
    }
  }
  return template
}

function createResponseTemplate(operation: AnyRecord): AnyRecord {
  const success = findSuccessResponse(operation)
  if (!success?.content || Object.keys(success.content).length === 0) return {}
  let prependBody =
    '# API Response Information\n\n' +
    "Below is the response from an API call. To help you understand the data, I've provided:\n\n" +
    '1. A detailed description of all fields in the response structure\n' +
    '2. The complete API response\n\n' +
    '## Response Structure\n\n'
  for (const [contentType, mediaType] of Object.entries<AnyRecord>(success.content)) {
    if (!mediaType?.schema) continue
    prependBody += `> Content-Type: ${contentType}\n\n`
    const schema = mediaType.schema
    if (schema.type === 'array' && schema.items) {
      prependBody += '- **items**: Array of items (Type: array)\n'
    } else if (schema.type === 'object' && schema.properties) {
      for (const propName of Object.keys(schema.properties).sort()) {
        const prop = schema.properties[propName]
        if (!prop) continue
        prependBody += `- **${propName}**: ${prop.description || ''}`
        if (prop.type) prependBody += ` (Type: ${prop.type})`
        prependBody += '\n'
      }
    }
  }
  prependBody += '\n## Original Response\n\n'
  return { prependBody }
}

function convertOperation(
  path: string,
  method: string,
  operation: AnyRecord,
  servers?: AnyRecord[],
): RawTool {
  let name = operation.operationId || ''
  if (!name) {
    const pathName = path.replace(/[{}]/g, '').replace(/\//g, '_')
    name = method.toLowerCase() + pathName.charAt(0).toUpperCase() + pathName.slice(1)
  }
  const tool: RawTool = {
    name,
    description: operation.summary || '',
    args: [],
    requestTemplate: createRequestTemplate(path, method, operation, servers),
    responseTemplate: {},
  }
  if (operation.security?.length > 0) {
    const schemeNames = Object.keys(operation.security[0])
    if (schemeNames.length > 0) tool.requestTemplate.security = { id: schemeNames[0] }
  }

  for (const param of operation.parameters || []) {
    const arg: ToolArg = {
      name: param.name,
      description: param.description || '',
      required: param.required || false,
      position: param.in,
    }
    if (param.schema) applySchemaToArg(arg, param.schema)
    tool.args.push(arg)
  }

  if (operation.requestBody?.content) {
    for (const contentType of Object.keys(operation.requestBody.content)) {
      const mediaType = operation.requestBody.content[contentType]
      const schema = mediaType?.schema
      if (
        schema &&
        (contentType.includes('application/json') ||
          contentType.includes('application/x-www-form-urlencoded')) &&
        schema.type === 'object' &&
        schema.properties
      ) {
        for (const propName of Object.keys(schema.properties)) {
          const prop = schema.properties[propName]
          if (!prop) continue
          const arg: ToolArg = {
            name: propName,
            description: prop.description || '',
            required: schema.required?.includes(propName) || false,
            position: 'body',
          }
          applySchemaToArg(arg, prop)
          tool.args.push(arg)
        }
      }
      break
    }
  }

  tool.args.sort((a, b) => a.name.localeCompare(b.name))
  return tool
}

/** Extract MCP tools and security schemes from an OpenAPI 3.x document. */
export function extractToolsFromOpenAPI(openapi: AnyRecord): {
  server: { name: string; securitySchemes: McpSecurityScheme[] }
  tools: RawTool[]
} {
  const securitySchemes: McpSecurityScheme[] = []
  if (openapi.components?.securitySchemes) {
    for (const [id, scheme] of Object.entries<AnyRecord>(openapi.components.securitySchemes)) {
      securitySchemes.push({
        id,
        type: scheme.type,
        scheme: scheme.scheme,
        in: scheme.in,
        name: scheme.name,
      })
    }
    securitySchemes.sort((a, b) => a.id.localeCompare(b.id))
  }

  const tools: RawTool[] = []
  for (const [path, pathItem] of Object.entries<AnyRecord>(openapi.paths || {})) {
    for (const method of ['get', 'post', 'put', 'delete', 'patch', 'options', 'head', 'trace']) {
      const operation = pathItem?.[method]
      if (!operation) continue
      const tool = convertOperation(path, method, operation, openapi.servers)
      tool.responseTemplate = createResponseTemplate(operation)
      tool.outputSchema = createOutputSchema(operation)
      tools.push(tool)
    }
  }
  tools.sort((a, b) => a.name.localeCompare(b.name))
  return { server: { name: 'openapi-server', securitySchemes }, tools }
}

/** Transform extracted OpenAPI operations into MCP toolSpecification fields. */
export function transformToolsFromConfig(config: {
  server: { name: string; securitySchemes: McpSecurityScheme[] }
  tools: RawTool[]
}): OpenApiParseResult {
  const toolsMeta: Record<string, McpToolMeta> = {}
  const tools: McpTool[] = config.tools.map((tool) => {
    const argsPosition: Record<string, string> = {}
    const requestTemplate = cloneValue(tool.requestTemplate)
    const headers: Array<{ key: string; value: string }> = Array.isArray(requestTemplate.headers)
      ? requestTemplate.headers
      : []
    const queryArgs: string[] = []
    const formArgs: string[] = []

    for (const arg of tool.args) {
      argsPosition[arg.name] = arg.position
      if (arg.position === 'path') {
        const escaped = arg.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        requestTemplate.url = String(requestTemplate.url || '').replace(
          new RegExp(`\\{${escaped}\\}`, 'g'),
          `{{.args.${arg.name}}}`,
        )
      } else if (arg.position === 'query') {
        queryArgs.push(arg.name)
      } else if (arg.position === 'header') {
        headers.push({ key: arg.name, value: `{{.args.${arg.name}}}` })
      } else if (arg.position === 'cookie') {
        headers.push({
          key: 'Cookie',
          value: `${arg.name}={{.args.${arg.name}}}`,
        })
      } else if (arg.position === 'body') {
        formArgs.push(arg.name)
      }
    }

    if (queryArgs.length === tool.args.length && tool.args.length > 0) {
      requestTemplate.argsToUrlParam = true
    } else if (queryArgs.length > 0) {
      const pairs = queryArgs.map((name) => `${name}={{.args.${name}}}`)
      requestTemplate.url += (requestTemplate.url.includes('?') ? '&' : '?') + pairs.join('&')
    }
    if (formArgs.length > 0) {
      requestTemplate.body = formArgs.map((name) => `${name}={{.args.${name}}}`).join('&')
    }
    requestTemplate.headers = headers

    toolsMeta[tool.name] = {
      enabled: true,
      templates: {
        'json-go-template': {
          responseTemplate: tool.responseTemplate,
          requestTemplate,
          argsPosition,
        },
      },
    }

    const properties: AnyRecord = {}
    for (const arg of tool.args) {
      const argSchema: AnyRecord = { ...(arg.schema || { type: arg.type || 'string' }) }
      if (arg.description) argSchema.description = arg.description
      if (arg.enum && !argSchema.enum) argSchema.enum = arg.enum
      if (arg.items && !argSchema.items) argSchema.items = arg.items
      if (arg.properties && !argSchema.properties) argSchema.properties = arg.properties
      properties[arg.name] = argSchema
    }
    return {
      name: tool.name,
      description: tool.description,
      inputSchema: {
        type: 'object',
        properties,
        required: tool.args.filter((a) => a.required).map((a) => a.name),
      },
      ...(tool.outputSchema ? { outputSchema: cloneValue(tool.outputSchema) } : {}),
    }
  })

  return {
    tools,
    toolsMeta,
    securitySchemes: config.server.securitySchemes || [],
  }
}

export function parseOpenApiToTools(content: string): OpenApiParseResult {
  return transformToolsFromConfig(extractToolsFromOpenAPI(parseOpenAPI(content)))
}

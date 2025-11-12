import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'

export interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AICompletionRequest {
  provider: 'openai' | 'anthropic' | 'local'
  model: string
  messages: AIMessage[]
  temperature?: number
  maxTokens?: number
  stream?: boolean
}

export interface AICompletionResponse {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  model: string
}

class AIAdapter {
  private openai: OpenAI | null = null
  private anthropic: Anthropic | null = null

  constructor() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      })
    }

    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      })
    }
  }

  async complete(request: AICompletionRequest): Promise<AICompletionResponse> {
    switch (request.provider) {
      case 'openai':
        return this.completeWithOpenAI(request)
      case 'anthropic':
        return this.completeWithAnthropic(request)
      case 'local':
        return this.completeWithLocal(request)
      default:
        throw new Error(`Unsupported provider: ${request.provider}`)
    }
  }

  private async completeWithOpenAI(
    request: AICompletionRequest
  ): Promise<AICompletionResponse> {
    if (!this.openai) {
      throw new Error('OpenAI API key not configured')
    }

    const response = await this.openai.chat.completions.create({
      model: request.model || 'gpt-4-turbo-preview',
      messages: request.messages,
      temperature: request.temperature || 0.7,
      max_tokens: request.maxTokens || 1000,
      stream: false,
    })

    const choice = response.choices[0]
    if (!choice || !choice.message.content) {
      throw new Error('No response from OpenAI')
    }

    return {
      content: choice.message.content,
      usage: {
        promptTokens: response.usage?.prompt_tokens || 0,
        completionTokens: response.usage?.completion_tokens || 0,
        totalTokens: response.usage?.total_tokens || 0,
      },
      model: response.model,
    }
  }

  private async completeWithAnthropic(
    request: AICompletionRequest
  ): Promise<AICompletionResponse> {
    if (!this.anthropic) {
      throw new Error('Anthropic API key not configured')
    }

    // Extract system message
    const systemMessage = request.messages.find((m) => m.role === 'system')
    const messages = request.messages.filter((m) => m.role !== 'system')

    const response = await this.anthropic.messages.create({
      model: request.model || 'claude-3-opus-20240229',
      system: systemMessage?.content,
      messages: messages.map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
      temperature: request.temperature || 0.7,
      max_tokens: request.maxTokens || 1000,
    })

    const content = response.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic')
    }

    return {
      content: content.text,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
      model: response.model,
    }
  }

  private async completeWithLocal(
    request: AICompletionRequest
  ): Promise<AICompletionResponse> {
    // Placeholder for local model integration (e.g., Ollama, llama.cpp)
    throw new Error('Local models not yet implemented')
  }

  async streamComplete(
    request: AICompletionRequest,
    onChunk: (chunk: string) => void
  ): Promise<AICompletionResponse> {
    if (request.provider === 'openai' && this.openai) {
      return this.streamOpenAI(request, onChunk)
    }
    throw new Error('Streaming not supported for this provider')
  }

  private async streamOpenAI(
    request: AICompletionRequest,
    onChunk: (chunk: string) => void
  ): Promise<AICompletionResponse> {
    if (!this.openai) {
      throw new Error('OpenAI API key not configured')
    }

    const stream = await this.openai.chat.completions.create({
      model: request.model || 'gpt-4-turbo-preview',
      messages: request.messages,
      temperature: request.temperature || 0.7,
      max_tokens: request.maxTokens || 1000,
      stream: true,
    })

    let fullContent = ''
    let model = ''

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        fullContent += content
        onChunk(content)
      }
      if (chunk.model) {
        model = chunk.model
      }
    }

    return {
      content: fullContent,
      usage: {
        promptTokens: 0, // Not available in streaming mode
        completionTokens: 0,
        totalTokens: 0,
      },
      model,
    }
  }
}

export const aiAdapter = new AIAdapter()

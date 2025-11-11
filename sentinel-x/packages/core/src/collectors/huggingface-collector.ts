import axios from 'axios'
import type { HuggingFaceSpace, HuggingFaceModel } from '../types'

export class HuggingFaceCollector {
  private baseUrl = 'https://huggingface.co/api'
  private token: string

  constructor(token?: string) {
    this.token = token || process.env.HUGGINGFACE_TOKEN || ''
  }

  async getTrendingSpaces(): Promise<HuggingFaceSpace[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/spaces`, {
        params: { sort: 'trending', limit: 100 },
        headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
      })

      return response.data.map((space: any) => ({
        spaceId: space.id,
        title: space.cardData?.title || space.id,
        author: space.author,
        sdk: space.sdk,
        likes: space.likes || 0,
        category: space.cardData?.sdk || 'other',
        description: space.cardData?.description,
        url: `https://huggingface.co/spaces/${space.id}`,
        trending: true,
      }))
    } catch (error) {
      console.error('HuggingFace spaces fetch error:', error)
      return []
    }
  }

  async getTrendingModels(): Promise<HuggingFaceModel[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/models`, {
        params: { sort: 'trending', limit: 100 },
        headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
      })

      return response.data.map((model: any) => ({
        modelId: model.id,
        author: model.author,
        modelName: model.modelId,
        downloads: model.downloads || 0,
        likes: model.likes || 0,
        tags: model.tags || [],
        pipeline: model.pipeline_tag,
        library: model.library_name,
        trending: true,
      }))
    } catch (error) {
      console.error('HuggingFace models fetch error:', error)
      return []
    }
  }

  async getModelDetails(modelId: string): Promise<HuggingFaceModel | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/models/${modelId}`, {
        headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
      })

      const data = response.data
      return {
        modelId: data.id,
        author: data.author,
        modelName: data.modelId,
        downloads: data.downloads || 0,
        likes: data.likes || 0,
        tags: data.tags || [],
        pipeline: data.pipeline_tag,
        library: data.library_name,
        trending: false,
      }
    } catch (error) {
      console.error(`HuggingFace model fetch error for ${modelId}:`, error)
      return null
    }
  }
}

import axios from 'axios'
import type { GitHubRepo } from '../types'

export class GitHubCollector {
  private token: string
  private baseUrl = 'https://api.github.com'

  constructor(token?: string) {
    this.token = token || process.env.GITHUB_TOKEN || ''
  }

  async getTrending(language?: string, since: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<GitHubRepo[]> {
    try {
      const url = `https://gh-trending-api.herokuapp.com/repositories/${language || ''}?since=${since}`
      const response = await axios.get(url)

      return response.data.map((repo: any) => ({
        fullName: repo.repositoryName,
        description: repo.description,
        url: repo.url,
        stars: repo.totalStars,
        forks: repo.forks,
        language: repo.language,
        topics: repo.builtBy?.map((dev: any) => dev.username) || [],
        trending: true,
        lastUpdated: new Date(),
      }))
    } catch (error) {
      console.error('GitHub trending fetch error:', error)
      return []
    }
  }

  async getRepoDetails(owner: string, repo: string): Promise<GitHubRepo | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/repos/${owner}/${repo}`, {
        headers: this.token ? { Authorization: `token ${this.token}` } : {},
      })

      const data = response.data
      return {
        fullName: data.full_name,
        description: data.description,
        url: data.html_url,
        stars: data.stargazers_count,
        forks: data.forks_count,
        language: data.language,
        topics: data.topics || [],
        trending: false,
        lastUpdated: new Date(data.updated_at),
      }
    } catch (error) {
      console.error(`GitHub repo fetch error for ${owner}/${repo}:`, error)
      return null
    }
  }
}

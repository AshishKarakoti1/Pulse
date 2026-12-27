export type Website = {
  id: string
  name: string
  domain: string
}

export type SampleWebsite = Website & {
  id: 'oakly' | 'portfolio'
}

export const sampleWebsites: SampleWebsite[] = [
  { id: 'oakly', name: 'Oakly', domain: 'oakly-blue.vercel.app' },
  { id: 'portfolio', name: 'Ashish\'s Portfolio', domain: 'portfolio.example' },
]

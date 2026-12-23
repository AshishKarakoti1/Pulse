export type Website = {
  id: string
  name: string
  domain: string
}

export type SampleWebsite = Website & {
  id: 'oakly' | 'portfolio'
  lastEvent: string
}

export const sampleWebsites: SampleWebsite[] = [
  { id: 'oakly', name: 'Oakly', domain: 'oakly-blue.vercel.app', lastEvent: '17:58' },
  { id: 'portfolio', name: 'Ashish\'s Portfolio', domain: 'portfolio.example', lastEvent: '17:46' },
]

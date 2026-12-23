export type Website = {
  id: string
  name: string
  domain: string
}

export type SampleWebsite = Website & {
  visitors: number
  pages: { path: string; views: number }[]
  lastEvent: string
}

// Fixed sample snapshot at 18:00 UTC on 22 December 2026.
export const sampleWebsites: SampleWebsite[] = [
  {
    id: 'oakly', name: 'Oakly', domain: 'oakly-blue.vercel.app',
    visitors: 480, lastEvent: '17:58',
    pages: [
      { path: '/', views: 640 },
      { path: '/shop', views: 400 },
      { path: '/about', views: 160 },
    ],
  },
  {
    id: 'portfolio', name: 'Ashish’s Portfolio', domain: 'portfolio.example',
    visitors: 120, lastEvent: '17:46',
    pages: [
      { path: '/', views: 132 },
      { path: '/projects', views: 72 },
      { path: '/contact', views: 36 },
    ],
  },
]

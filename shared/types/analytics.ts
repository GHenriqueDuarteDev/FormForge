import type { LandingPageStatus } from './landing-page'

export type AnalyticsFeedbackLevel = 'empty' | 'low' | 'medium' | 'high'

export type AnalyticsFeedback = {
  level: AnalyticsFeedbackLevel
  message: string
}

export type AnalyticsKpis = {
  status: LandingPageStatus
  updatedAt: string
  totalViews: number
  totalSubmissions: number
  conversionRate: number
}

export type AnalyticsVersionItem = {
  id: string
  versionNumber: number
  publishedAt: string
  isActive: boolean
}

export type AnalyticsOfferItem = {
  id: string
  title: string
  maxSlots: number | null
  occupiedSlots: number
  remainingSlots: number | null
}

export type LandingPageAnalyticsResponse = {
  landingPage: {
    id: string
    title: string
    slug: string
    status: LandingPageStatus
    updatedAt: string
  }
  kpis: AnalyticsKpis
  feedback: AnalyticsFeedback
  versions: AnalyticsVersionItem[]
  offers: AnalyticsOfferItem[]
}

export type AccountAnalyticsResponse = {
  submissions: {
    total: number
    last7Days: number
  }
  views: {
    publishedPages: number
    conversionRate: number
  }
  landingPages: {
    total: number
    published: number
    draft: number
    unpublished: number
    publishedWithViewsAndNoSubmissions: number
  }
  slots: {
    capacity: number
    occupied: number
    remaining: number
    fullOffers: number
  }
}

export type ExportFormat = 'csv' | 'txt'

export type ExportSubmissionsFile = {
  filename: string
  contentType: string
  body: string
}

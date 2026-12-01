import type { AppInfo } from '@/types/app'
export const APP_ID = `${process.env.NEXT_PUBLIC_APP_ID}`
export const API_KEY = `${process.env.NEXT_PUBLIC_APP_KEY}`
export const API_URL = `${process.env.NEXT_PUBLIC_API_URL}`
export const APP_INFO: AppInfo = {
  title: 'HKDSE Maths Tutor',
  description: 'Ask a question or revise a topic. Every final answer is checked with a computer-algebra engine before it reaches you.',
  copyright: 'HKDSE Maths Tutor',
  privacy_policy: '',
  default_language: 'en',
  disable_session_same_site: false, // set it to true if you want to embed the chatbot in an iframe
}

/**
 * Start-node variables that exist for testing but must not appear in the
 * student-facing welcome form. `answer_key` is the verifier's reference
 * answer: staff can still fill it in Dify's own web app, but a student should
 * never see a field called "Answer key (testing only)".
 */
export const HIDDEN_INPUT_KEYS = ['answer_key']

export const isShowPrompt = false
export const promptTemplate = 'I want you to act as a javascript console.'

export const API_PREFIX = '/api'

export const LOCALE_COOKIE_NAME = 'locale'

export const DEFAULT_VALUE_MAX_LEN = 48

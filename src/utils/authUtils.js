import { apiRequest } from './apiRequest'

export const registerUser = credentials =>
  apiRequest('/auth/signup', { method: 'POST', body: credentials })

export const loginUser = credentials =>
  apiRequest('/auth/signin', { method: 'POST', body: credentials })

export const getUser = (token, signal) =>
  apiRequest('/auth/me', { token, signal })

export const deleteAccount = token =>
  apiRequest('/auth/me', { method: 'DELETE', token, expectJson: false })

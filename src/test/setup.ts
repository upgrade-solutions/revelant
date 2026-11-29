import '@testing-library/jest-dom/vitest'
import { resetCacheForTests } from '../store/storage'

beforeEach(() => {
  localStorage.clear()
  resetCacheForTests()
})

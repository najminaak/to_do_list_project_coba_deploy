import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import App from '../src/App.vue'

describe('App.vue', () => {
  it('renders app header', () => {
    const wrapper = mount(App)
    // pastikan teks judul muncul
    expect(wrapper.text()).toContain('ClearList')
  })
})

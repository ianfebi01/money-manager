import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Markdown from '@/components/Parsers/Markdown'

describe( 'Markdown', () => {
  it( 'renders sanitized markdown html', () => {
    const { container } = render(
      <Markdown content="**Hello** [site](https://example.com)" />
    )
    const html = container.innerHTML

    expect( html ).toContain( '<strong>Hello</strong>' )
    expect( html ).toContain( 'href="https://example.com"' )
    expect( html ).toContain( 'target="_blank"' )
  } )

  it( 'strips script tags from markdown content', () => {
    const { container } = render(
      <Markdown content={'<script>alert(1)</script><p>safe</p>'} />
    )

    expect( container.innerHTML ).not.toContain( '<script' )
    expect( container.textContent ).toContain( 'safe' )
  } )

  it( 'renders a truncated excerpt when excerpt is provided', () => {
    const { container } = render(
      <Markdown
        content="one two three four"
        excerpt={2}
      />
    )

    expect( container.textContent ).toContain( 'one two' )
    expect( container.textContent ).not.toContain( 'three' )
    expect( container.textContent ).toContain( '…' )
  } )
} )

import { describe, expect, it } from 'vitest'
import sanitize from '@/utils/sanitize'

describe( 'sanitize', () => {
  it( 'keeps safe richtext tags and removes scripts', () => {
    const input = '<p>Hello <strong>world</strong><script>alert(1)</script></p>'

    expect( sanitize( input, 'richtext' ) ).toBe(
      '<p>Hello <strong>world</strong></p>'
    )
  } )

  it( 'strips all tags when no type is given', () => {
    expect( sanitize( '<p>Hello <b>world</b></p>' ) ).toBe( 'Hello world' )
  } )

  it( 'restricts tags for specialized types', () => {
    expect( sanitize( '<p><a href="/x">link</a></p>', 'paragraph' ) ).toBe(
      '<a href="/x">link</a>'
    )
  } )

  it( 'throws for unsupported sanitize types', () => {
    expect( () => sanitize( '<p>x</p>', 'unknown' as never ) ).toThrow(
      /Value error/
    )
  } )
} )

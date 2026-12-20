import { describe, expect, it } from 'vitest'
import parseMd, { getPlainText } from '@/utils/parseMd'
import truncate from '@/utils/truncate'
import capitalizeFirst from '@/utils/capitalize-first'

describe( 'parseMd', () => {
  it( 'renders markdown emphasis and links', () => {
    const html = parseMd( '**bold** and [site](https://example.com)' )

    expect( html ).toContain( '<strong>bold</strong>' )
    expect( html ).toContain( 'href="https://example.com"' )
    expect( html ).toContain( 'target="_blank"' )
    expect( html ).toContain( 'rel="noopener noreferrer"' )
  } )

  it( 'removes unsafe html and script tags', () => {
    const html = parseMd( '<script>alert(1)</script><p>safe</p>' )

    expect( html ).not.toContain( '<script' )
    expect( html ).toContain( 'safe' )
  } )

  it( 'extracts plain text from markdown', () => {
    expect( getPlainText( 'Hello **world**' ) ).toContain( 'Hello' )
    expect( getPlainText( 'Hello **world**' ) ).not.toContain( '**' )
  } )
} )

describe( 'truncate', () => {
  it( 'limits words after sanitizing markup', () => {
    expect( truncate( '<b>one</b> two three', 2 ) ).toBe( 'one two&hellip;' )
  } )
} )

describe( 'capitalizeFirst', () => {
  it( 'uppercases the first character only', () => {
    expect( capitalizeFirst( 'money manager' ) ).toBe( 'Money manager' )
  } )
} )

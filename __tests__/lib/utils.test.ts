import { describe, expect, it } from 'vitest'
import { enUS, id } from 'date-fns/locale'
import { cn, formatBigNumber, getMonthNameFromIndex } from '@/lib/utils'

describe( 'cn', () => {
  it( 'merges conditional classes and resolves tailwind conflicts', () => {
    const result = cn( 'px-2 py-1', false && 'hidden', 'px-4' )

    expect( result ).toContain( 'py-1' )
    expect( result ).toContain( 'px-4' )
    expect( result ).not.toContain( 'px-2' )
    expect( result ).not.toContain( 'hidden' )
  } )
} )

describe( 'getMonthNameFromIndex', () => {
  it( 'returns localized short month names', () => {
    expect( getMonthNameFromIndex( 0, enUS ) ).toBe( 'Jan' )
    expect( getMonthNameFromIndex( 4, id ) ).toBe( 'Mei' )
  } )

  it( 'supports custom date-fns formats', () => {
    expect( getMonthNameFromIndex( 11, enUS, 'LLLL' ) ).toBe( 'December' )
  } )
} )

describe( 'formatBigNumber', () => {
  it( 'formats large values in compact notation', () => {
    expect( formatBigNumber( 1500000 ) ).toBe( '1.5M' )
    expect( formatBigNumber( 2500 ) ).toBe( '2.5k' )
  } )

  it( 'keeps decimals only when asked', () => {
    expect( formatBigNumber( 5.678 ) ).toBe( '5.68' )
    expect( formatBigNumber( 5.678, true ) ).toBe( '6' )
    expect( formatBigNumber( '12.345' ) ).toBe( '12.3' )
  } )
} )

import { describe, expect, it } from 'vitest'
import formatCurency from '@/utils/format-curency'

describe( 'formatCurency', () => {
  it( 'formats IDR with the Indonesian currency locale', () => {
    expect( formatCurency( 1500000 ) ).toBe( 'Rp\u00a01.500.000' )
    expect( formatCurency( 0 ) ).toBe( 'Rp\u00a00' )
  } )

  it( 'formats IDRK in thousands with up to one decimal', () => {
    expect( formatCurency( 1500000, 'IDRK' ) ).toBe( 'Rp. 1.500K' )
    expect( formatCurency( 1234567, 'IDRK' ) ).toBe( 'Rp. 1.234,6K' )
  } )

  it( 'falls back to IDR for unknown currencies', () => {
    expect( formatCurency( 2500000, 'USD' ) ).toBe( 'Rp\u00a02.500.000' )
  } )
} )

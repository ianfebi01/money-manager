import type { ReactNode } from 'react'
import { renderHook } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useFormatDate } from '@/lib/hooks/useFormatDate'

const createWrapper = ( locale: 'en' | 'id' ) =>
  function Wrapper( { children }: { children: ReactNode } ) {
    return (
      <NextIntlClientProvider
        locale={locale}
        messages={{}}
      >
        {children}
      </NextIntlClientProvider>
    )
  }

describe( 'useFormatDate', () => {
  afterEach( () => {
    vi.useRealTimers()
  } )

  it( 'formats dates in the English locale', () => {
    const { result } = renderHook( () => useFormatDate(), {
      wrapper : createWrapper( 'en' ),
    } )
    const date = '2026-01-15T10:20:30'

    expect( result.current.normal( date ) ).toBe( '15:01:2026' )
    expect( result.current.slash( date ) ).toBe( '15/01/2026' )
    expect( result.current.time( date ) ).toBe( '10:20:30' )
    expect( result.current.month( date ) ).toBe( '01' )
    expect( result.current.year( date ) ).toBe( '2026' )
    expect( result.current.spaceMonthText( date ) ).toBe( '15 Jan 2026' )
    expect( result.current.spaceMonthYear( date ) ).toBe( 'Jan 2026' )
    expect( result.current.startDateNoTime( date ) ).toBe(
      '2026-01-15 10:20:30'
    )
    expect( result.current.endDateNoTime( date ) ).toBe(
      '2026-01-15 23:59:59'
    )
  } )

  it( 'uses Indonesian month names for the id locale', () => {
    const { result } = renderHook( () => useFormatDate(), {
      wrapper : createWrapper( 'id' ),
    } )

    expect( result.current.spaceMonthText( '2026-05-15T10:00:00' ) ).toBe(
      '15 Mei 2026'
    )
    expect( result.current.spaceMonthYear( '2026-05-15T10:00:00' ) ).toBe(
      'Mei 2026'
    )
  } )

  it( 'calculates age in birthDayAndYear', () => {
    vi.useFakeTimers()
    vi.setSystemTime( new Date( 2026, 11, 20 ) )

    const { result } = renderHook( () => useFormatDate(), {
      wrapper : createWrapper( 'en' ),
    } )

    expect( result.current.birthDayAndYear( '2000-01-01T12:00:00' ) ).toBe(
      '01 Jan 2000 (26 tahun)'
    )
  } )
} )

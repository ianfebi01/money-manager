// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { NextRequest, NextResponse } from 'next/server'
import {
  addRateLimitHeaders,
  checkRateLimit,
  rateLimitResponse,
  RATE_LIMITS,
} from '@/lib/rateLimit'

const uniqueId = () => `test-${Date.now()}-${Math.random()}`

describe( 'checkRateLimit', () => {
  it( 'allows requests up to the limit and rejects the rest', () => {
    const key = uniqueId()
    const req = new NextRequest( 'http://localhost/api/test' )
    const config = {
      limit         : 2,
      windowSeconds : 60,
      identifier    : () => key,
    }

    const first = checkRateLimit( req, config )
    const second = checkRateLimit( req, config )
    const third = checkRateLimit( req, config )

    expect( first ).toMatchObject( { success : true, limit : 2, remaining : 1 } )
    expect( second ).toMatchObject( { success : true, limit : 2, remaining : 0 } )
    expect( third ).toMatchObject( { success : false, limit : 2, remaining : 0 } )
  } )

  it( 'resets the counter after the window expires', () => {
    vi.useFakeTimers()
    vi.setSystemTime( new Date( '2026-01-01T00:00:00Z' ) )

    try {
      const key = uniqueId()
      const req = new NextRequest( 'http://localhost/api/test' )
      const config = {
        limit         : 1,
        windowSeconds : 60,
        identifier    : () => key,
      }

      expect( checkRateLimit( req, config ).success ).toBe( true )
      expect( checkRateLimit( req, config ).success ).toBe( false )

      vi.advanceTimersByTime( 61 * 1000 )

      expect( checkRateLimit( req, config ).success ).toBe( true )
    } finally {
      vi.useRealTimers()
    }
  } )

  it( 'keys requests by forwarded IP when no identifier is provided', () => {
    const ip = `10.0.0.${Math.floor( Math.random() * 254 ) + 1}`
    const req = new NextRequest( 'http://localhost/api/test', {
      headers : { 'x-forwarded-for' : `${ip}, 10.0.0.1` },
    } )

    const result = checkRateLimit( req, RATE_LIMITS.standard )

    expect( result.success ).toBe( true )
    expect( result.limit ).toBe( RATE_LIMITS.standard.limit )
  } )
} )

describe( 'rate limit responses', () => {
  it( 'builds a 429 response with retry and rate limit headers', async () => {
    const result = {
      success   : false,
      limit     : 100,
      remaining : 0,
      reset     : Date.now() + 30_000,
    }
    const response = rateLimitResponse( result )

    expect( response.status ).toBe( 429 )
    expect( response.headers.get( 'X-RateLimit-Limit' ) ).toBe( '100' )
    expect( response.headers.get( 'X-RateLimit-Remaining' ) ).toBe( '0' )
    expect( response.headers.get( 'Retry-After' ) ).not.toBeNull()
    await expect( response.json() ).resolves.toMatchObject( {
      error : 'Too many requests',
    } )
  } )

  it( 'adds rate limit headers to successful responses', () => {
    const response = NextResponse.json( { data : [] } )
    const result = {
      success   : true,
      limit     : 100,
      remaining : 99,
      reset     : Date.now() + 60_000,
    }
    const withHeaders = addRateLimitHeaders( response, result )

    expect( withHeaders.headers.get( 'X-RateLimit-Limit' ) ).toBe( '100' )
    expect( withHeaders.headers.get( 'X-RateLimit-Remaining' ) ).toBe( '99' )
    expect( withHeaders.headers.get( 'X-RateLimit-Reset' ) ).toBe(
      String( result.reset )
    )
  } )
} )

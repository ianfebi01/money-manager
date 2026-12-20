import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

type Messages = { [key: string]: string | Messages }

const loadMessages = ( locale: 'en' | 'id' ): Messages => {
  const file = path.resolve( process.cwd(), 'messages', `${locale}.json` )

  return JSON.parse( readFileSync( file, 'utf8' ) ) as Messages
}

const flattenEntries = (
  messages: Messages,
  prefix = ''
): [string, string][] =>
  Object.entries( messages ).flatMap( ( [key, value] ) => {
    const fullKey = prefix ? `${prefix}.${key}` : key

    if ( typeof value === 'string' ) {
      return [[fullKey, value] as [string, string]]
    }

    return flattenEntries( value, fullKey )
  } )

const ALLOWED_EMPTY = [
  'discover_features.line2.prefix',
  'featured_ai.line2.prefix',
]

describe( 'i18n messages', () => {
  const en = flattenEntries( loadMessages( 'en' ) )
  const id = flattenEntries( loadMessages( 'id' ) )

  it( 'has identical keys in both locales', () => {
    expect( id.map( ( [key] ) => key ).sort() ).toEqual(
      en.map( ( [key] ) => key ).sort()
    )
  } )

  it( 'has no unexpected empty translations', () => {
    const unexpectedEmpty = ( entries: [string, string][] ) =>
      entries
        .filter( ( [, value] ) => value.trim().length === 0 )
        .map( ( [key] ) => key )
        .filter( ( key ) => !ALLOWED_EMPTY.includes( key ) )

    expect( unexpectedEmpty( en ) ).toEqual( [] )
    expect( unexpectedEmpty( id ) ).toEqual( [] )
  } )
} )

import { describe, expect, it } from 'vitest'
import * as yup from 'yup'
import { generateValidationSchema } from '@/lib/validation/generateValidationSchema'
import type { IDynamicForm } from '@/types/form'

const fields: IDynamicForm[] = [
  {
    name        : 'email',
    label       : 'Email',
    type        : 'email',
    placeholder : 'you@example.com',
    validation  : { required : true },
  },
  {
    name        : 'amount',
    label       : 'Amount',
    type        : 'text',
    placeholder : '1000',
    validation  : {
      required   : true,
      numeric    : true,
      charLength : { min : 2, max : 5 },
    },
  },
  {
    name        : 'phone',
    label       : 'Phone',
    type        : 'phone',
    placeholder : '0812',
  },
]

describe( 'generateValidationSchema', () => {
  const schema = generateValidationSchema( fields )

  it( 'accepts valid input', async () => {
    await expect(
      schema.validate( {
        email  : 'user@example.com',
        amount : '1234',
        phone  : '08123456789',
      } )
    ).resolves.toBeDefined()
  } )

  it( 'rejects invalid emails and required values', async () => {
    await expect(
      schema.validateAt( 'email', { email : 'not-an-email' } )
    ).rejects.toThrow()

    await expect( schema.validateAt( 'email', { email : '' } ) ).rejects.toThrow()
  } )

  it( 'enforces numeric values and length limits', async () => {
    await expect(
      schema.validateAt( 'amount', { amount : '12a' } )
    ).rejects.toThrow( /Amount must be number only/ )

    await expect(
      schema.validateAt( 'amount', { amount : '1' } )
    ).rejects.toThrow()

    await expect(
      schema.validateAt( 'amount', { amount : '123456' } )
    ).rejects.toThrow()
  } )

  it( 'validates phone numbers', async () => {
    await expect(
      schema.validateAt( 'phone', { phone : 'abc' } )
    ).rejects.toThrow( /Phone number is not valid/ )

    await expect(
      schema.validateAt( 'phone', { phone : '08123' } )
    ).resolves.toBe( '08123' )
  } )

  it( 'validates single and multiple selects', async () => {
    const selectSchema = generateValidationSchema( [
      {
        name        : 'category',
        label       : 'Category',
        type        : 'select',
        placeholder : 'Pick one',
        select      : { isMulti : false },
        validation  : { required : true },
      },
      {
        name        : 'tags',
        label       : 'Tags',
        type        : 'select',
        placeholder : 'Pick many',
        select      : { isMulti : true },
        validation  : { required : true },
      },
    ] )

    await expect(
      selectSchema.validate( {
        category : { label : 'Food', value : 1 },
        tags     : [{ label : 'Monthly', value : 2 }],
      } )
    ).resolves.toBeDefined()

    await expect(
      selectSchema.validateAt( 'category', { category : undefined } )
    ).rejects.toThrow()

    await expect(
      selectSchema.validateAt( 'tags', { tags : [] } )
    ).rejects.toThrow( /Tags is a required field/ )

    await expect(
      selectSchema.validateAt( 'category', {
        category : { label : 'Food', value : 'bad' },
      } )
    ).rejects.toThrow()
  } )
} )

describe( 'generateValidationSchema output', () => {
  it( 'returns a yup object schema', () => {
    expect( generateValidationSchema( fields ) ).toBeInstanceOf( yup.ObjectSchema )
  } )
} )

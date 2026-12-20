import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Button from '@/components/Buttons/Button'

describe( 'Button', () => {
  it( 'renders children and handles clicks', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    render( <Button onClick={onClick}>Save</Button> )

    const button = screen.getByRole( 'button', { name : 'Save' } )

    await user.click( button )

    expect( onClick ).toHaveBeenCalledOnce()
    expect( button ).toHaveAttribute( 'type', 'button' )
  } )

  it( 'applies variant and custom classes', () => {
    render(
      <Button
        variant="secondary"
        className="extra-class"
      >
        Cancel
      </Button>
    )

    const button = screen.getByRole( 'button', { name : 'Cancel' } )

    expect( button ).toHaveClass( 'button', 'button-secondary', 'extra-class' )
  } )

  it( 'disables the button and shows a spinner while loading', () => {
    render(
      <Button
        loading
        variant="iconOnly"
        ariaLabel="Saving"
      >
        Save
      </Button>
    )

    const button = screen.getByRole( 'button', { name : 'Saving' } )

    expect( button ).toBeDisabled()
    expect( screen.getByRole( 'status', { hidden : true } ) ).toBeInTheDocument()
    expect( screen.queryByText( 'Save' ) ).not.toBeInTheDocument()
  } )

  it( 'respects disabled and submit props', () => {
    render(
      <Button
        type="submit"
        disabled
      >
        Submit
      </Button>
    )

    const button = screen.getByRole( 'button', { name : 'Submit' } )

    expect( button ).toBeDisabled()
    expect( button ).toHaveAttribute( 'type', 'submit' )
  } )
} )

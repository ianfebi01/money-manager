import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePWAInstall } from '@/lib/hooks/usePWAInstall'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
}

const createPromptEvent = (
  outcome: 'accepted' | 'dismissed' = 'accepted'
): InstallPromptEvent => {
  const prompt = vi.fn( async () => undefined )
  const event = new Event( 'beforeinstallprompt', { cancelable : true } ) as InstallPromptEvent

  Object.defineProperty( event, 'prompt', { value : prompt } )
  Object.defineProperty( event, 'userChoice', {
    value : Promise.resolve( { outcome, platform : 'web' } ),
  } )

  return event
}

describe( 'usePWAInstall', () => {
  beforeEach( () => {
    localStorage.clear()
    vi.useFakeTimers()
    vi.setSystemTime( new Date( '2026-01-01T00:00:00Z' ) )
  } )

  afterEach( () => {
    vi.useRealTimers()
    localStorage.clear()
  } )

  it( 'shows the prompt after the delay when install is available', () => {
    const { result } = renderHook( () => usePWAInstall( 1000 ) )

    expect( result.current.isInstallable ).toBe( false )
    expect( result.current.isShowPrompt ).toBe( false )

    act( () => {
      window.dispatchEvent( createPromptEvent() )
    } )

    expect( result.current.isInstallable ).toBe( true )
    expect( result.current.isShowPrompt ).toBe( false )

    act( () => {
      vi.advanceTimersByTime( 1000 )
    } )

    expect( result.current.isShowPrompt ).toBe( true )
  } )

  it( 'accepts the install prompt and resets state', async () => {
    const { result } = renderHook( () => usePWAInstall( 1000 ) )
    const event = createPromptEvent( 'accepted' )

    act( () => {
      window.dispatchEvent( event )
    } )

    act( () => {
      vi.advanceTimersByTime( 1000 )
    } )

    await act( async () => {
      await result.current.handleInstall()
    } )

    expect( event.prompt ).toHaveBeenCalledOnce()
    expect( result.current.isInstallable ).toBe( false )
    expect( result.current.isShowPrompt ).toBe( false )
  } )

  it( 'stores dismissal and hides the prompt for the cooldown period', () => {
    const { result, unmount } = renderHook( () => usePWAInstall( 1000 ) )

    act( () => {
      window.dispatchEvent( createPromptEvent() )
    } )

    act( () => {
      vi.advanceTimersByTime( 1000 )
    } )

    act( () => {
      result.current.handleDismiss()
    } )

    expect( result.current.isShowPrompt ).toBe( false )
    expect( localStorage.getItem( 'pwa-install-dismissed' ) ).toBe(
      String( Date.now() )
    )

    unmount()

    const second = renderHook( () => usePWAInstall( 1000 ) )

    act( () => {
      window.dispatchEvent( createPromptEvent() )
    } )

    act( () => {
      vi.advanceTimersByTime( 1000 )
    } )

    expect( second.result.current.isShowPrompt ).toBe( false )
  } )

  it( 'cleans up event listeners on unmount', () => {
    const addSpy = vi.spyOn( window, 'addEventListener' )
    const removeSpy = vi.spyOn( window, 'removeEventListener' )
    const { unmount } = renderHook( () => usePWAInstall( 1000 ) )

    expect( addSpy ).toHaveBeenCalledWith(
      'beforeinstallprompt',
      expect.any( Function )
    )
    expect( addSpy ).toHaveBeenCalledWith( 'appinstalled', expect.any( Function ) )

    unmount()

    expect( removeSpy ).toHaveBeenCalledWith(
      'beforeinstallprompt',
      expect.any( Function )
    )
    expect( removeSpy ).toHaveBeenCalledWith( 'appinstalled', expect.any( Function ) )

    addSpy.mockRestore()
    removeSpy.mockRestore()
  } )
} )

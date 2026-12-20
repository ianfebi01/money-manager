'use client'

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

interface MyPosYProps {
  myposy?: number
  winheight?: number
}

function subscribeResize( onStoreChange: () => void ) {
  window.addEventListener( 'resize', onStoreChange )

  return () => window.removeEventListener( 'resize', onStoreChange )
}

function getWinHeight() {
  return window.innerHeight
}

function getServerWinHeight() {
  return 0
}

const SectionProvider = ( {
  children,
}: {
  children: React.ReactElement<MyPosYProps>[] | React.ReactElement<MyPosYProps>
} ) => {
  const [myPosY, setMyPosY] = useState<number>( 0 )
  const winHeight = useSyncExternalStore(
    subscribeResize,
    getWinHeight,
    getServerWinHeight
  )

  const sectionRef = useRef<HTMLDivElement>( null )

  const handleScroll = useCallback( () => {
    if ( sectionRef.current ) {
      const { top } = sectionRef.current.getBoundingClientRect()
      setMyPosY( top )
    }
  }, [] )

  useEffect( () => {
    // Add event listener when component mounts
    window.addEventListener( 'scroll', handleScroll )

    // Cleanup function to remove event listener
    return () => {
      window.removeEventListener( 'scroll', handleScroll )
    }
  }, [handleScroll] )

  return (
    <div ref={sectionRef}>
      {React.Children.map( children, ( child ) => {
        if ( React.isValidElement( child ) ) {
          return React.cloneElement( child, {
            myposy    : myPosY,
            winheight : winHeight,
          } ) // Passing myPosY to React child components
        }

        return child
      } )}
    </div>
  )
}

export default SectionProvider

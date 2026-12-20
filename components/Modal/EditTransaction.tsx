'use client'
import Spinner from '@/components/Icons/Spinner'
import { ITransaction } from '@/types/api/transaction'
import dynamic from 'next/dynamic'

const EditTransactionModal = dynamic(
  () => import( './EditTransactionModal' ),
  {
    ssr     : false,
    loading : () => (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/75">
        <Spinner classes="!h-10 !w-10" />
      </div>
    ),
  }
)

interface Props {
  isOpen: boolean
  setIsOpen: ( value: boolean ) => void
  initialValue?: ITransaction
}

const EditTransaction = ( props: Props ) => {
  if ( !props.isOpen && !props.initialValue ) return null

  return <EditTransactionModal {...props} />
}

export default EditTransaction

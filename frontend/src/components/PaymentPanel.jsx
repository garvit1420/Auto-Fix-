import { useState } from 'react'
import { usePayment, usePayBooking, useDownloadInvoice } from '../hooks/usePayments'
import { PAYMENT_METHODS } from '../constants/paymentMethods'
import Card from './ui/Card'
import Select from './ui/Select'
import Button from './ui/Button'
import Skeleton from './ui/Skeleton'

/** Shown once a booking is COMPLETED — lets the customer pay (simulated) and
 * download the generated invoice. Read-only for the mechanic side. */
export default function PaymentPanel({ bookingId, payable = true }) {
  const { data: payment, isLoading } = usePayment(bookingId)
  const payBooking = usePayBooking()
  const downloadInvoice = useDownloadInvoice()
  const [method, setMethod] = useState(PAYMENT_METHODS[0].value)

  if (isLoading) return <Skeleton className="h-24" />

  return (
    <Card elevated className="flex flex-col gap-3">
      <h3>Payment</h3>
      {payment?.status === 'PAID' ? (
        <>
          <p className="text-sm">
            Paid via {payment.method} · Ref {payment.transaction_ref}
          </p>
          <p className="text-sm">Total: ${payment.invoice?.total ?? payment.amount}</p>
          <Button
            variant="secondary"
            onClick={() => downloadInvoice.mutate(bookingId)}
            disabled={downloadInvoice.isPending}
            className="self-start"
          >
            {downloadInvoice.isPending ? 'Downloading…' : 'Download invoice'}
          </Button>
        </>
      ) : payable ? (
        <div className="flex flex-wrap items-end gap-3">
          <Select label="Payment method" options={PAYMENT_METHODS} value={method} onChange={(e) => setMethod(e.target.value)} />
          <Button onClick={() => payBooking.mutate({ bookingId, method })} disabled={payBooking.isPending}>
            {payBooking.isPending ? 'Processing…' : 'Pay now'}
          </Button>
        </div>
      ) : (
        <p className="text-slate text-sm">Waiting for the customer to complete payment.</p>
      )}
    </Card>
  )
}

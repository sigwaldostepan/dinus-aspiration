'use client'

import { useId, useState } from 'react'

import { type DateRange } from 'react-day-picker'
import { Button } from '#components/ui/button'
import { Calendar } from '#components/ui/calendar'
import { Label } from '#components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '#components/ui/popover'
import { cn } from 'cn'
import { ChevronDownIcon } from 'lucide-react'

export type { DateRange }

function formatRange(range: DateRange | undefined) {
  return range?.from && range?.to
    ? `${range.from.toLocaleDateString()} - ${range.to.toLocaleDateString()}`
    : 'Pick a date'
}

const DatePicker = ({
  label,
  value,
  onChange,
  className,
  numberOfMonths = 1,
}: {
  label?: string
  value?: DateRange
  onChange?: (range: DateRange) => void
  className?: string
  numberOfMonths?: number
}) => {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange | undefined>(value)

  const commit = () => {
    if (!draft?.from || !draft.to) return
    onChange?.(draft)
    setOpen(false)
  }

  return (
    <div className={cn('flex w-full max-w-xs flex-col gap-2', className)}>
      {label && (
        <Label htmlFor={id} className='px-1'>
          {label}
        </Label>
      )}
      <Popover
        open={open}
        onOpenChange={next => {
          if (next) setDraft(value)
          setOpen(next)
        }}
      >
        <PopoverTrigger asChild>
          <Button variant='outline' id={id} className='w-full justify-between font-normal'>
            {formatRange(value)}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-auto overflow-hidden p-0' align='start'>
          <Calendar
            mode='range'
            numberOfMonths={numberOfMonths}
            selected={draft}
            onSelect={setDraft}
          />
          <div className='flex justify-end gap-2 border-t p-2'>
            <Button variant='secondary' size='sm' onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button size='sm' disabled={!draft?.from || !draft.to} onClick={commit}>
              Terapkan
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export { DatePicker }

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import type { EventFormData, NGOEvent, EventStatus } from '../types'
import { timestampToDateInput } from '../services/eventService'

interface EventFormProps {
  defaultValues?: Partial<NGOEvent>
  onSubmit: (data: EventFormData) => Promise<void>
  onCancel: () => void
  isSubmitting: boolean
  submitLabel?: string
  isEdit?: boolean
}

const STATUS_OPTIONS: EventStatus[] = ['Upcoming', 'Ongoing', 'Completed', 'Cancelled']

// Minimum date = today for new events
function todayString(): string {
  return new Date().toISOString().split('T')[0]
}

export default function EventForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel = 'Save Event',
  isEdit = false,
}: EventFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormData>({
    defaultValues: defaultValues
      ? {
          eventName: defaultValues.eventName ?? '',
          description: defaultValues.description ?? '',
          eventDate: timestampToDateInput(defaultValues.eventDate),
          location: defaultValues.location ?? '',
          requiredVolunteers: defaultValues.requiredVolunteers ?? 1,
          status: defaultValues.status ?? 'Upcoming',
        }
      : {
          status: 'Upcoming',
          requiredVolunteers: 1,
        },
  })

  useEffect(() => {
    if (defaultValues) {
      reset({
        eventName: defaultValues.eventName ?? '',
        description: defaultValues.description ?? '',
        eventDate: timestampToDateInput(defaultValues.eventDate),
        location: defaultValues.location ?? '',
        requiredVolunteers: defaultValues.requiredVolunteers ?? 1,
        status: defaultValues.status ?? 'Upcoming',
      })
    }
  }, [defaultValues, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Event Name */}
        <div className="sm:col-span-2">
          <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="eventName">
            Event Name
          </label>
          <input
            id="eventName"
            type="text"
            placeholder="Community Clean-Up Drive"
            autoComplete="off"
            className={`input-glass ${errors.eventName ? 'border-red-400/60' : ''}`}
            {...register('eventName', {
              required: 'Event name is required',
              minLength: { value: 3, message: 'Min 3 characters' },
            })}
          />
          {errors.eventName && (
            <p className="text-red-400 text-xs mt-1.5">{errors.eventName.message}</p>
          )}
        </div>

        {/* Event Date */}
        <div>
          <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="eventDate">
            Event Date
          </label>
          <input
            id="eventDate"
            type="date"
            min={isEdit ? undefined : todayString()}
            className={`input-glass [color-scheme:dark] ${errors.eventDate ? 'border-red-400/60' : ''}`}
            {...register('eventDate', { required: 'Event date is required' })}
          />
          {errors.eventDate && (
            <p className="text-red-400 text-xs mt-1.5">{errors.eventDate.message}</p>
          )}
        </div>

        {/* Location */}
        <div>
          <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="location">
            Location
          </label>
          <input
            id="location"
            type="text"
            placeholder="Central Park, Mumbai"
            autoComplete="off"
            className={`input-glass ${errors.location ? 'border-red-400/60' : ''}`}
            {...register('location', { required: 'Location is required' })}
          />
          {errors.location && (
            <p className="text-red-400 text-xs mt-1.5">{errors.location.message}</p>
          )}
        </div>

        {/* Required Volunteers */}
        <div>
          <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="requiredVolunteers">
            Required Volunteers
          </label>
          <input
            id="requiredVolunteers"
            type="number"
            min={1}
            placeholder="10"
            className={`input-glass ${errors.requiredVolunteers ? 'border-red-400/60' : ''}`}
            {...register('requiredVolunteers', {
              required: 'Required volunteers is required',
              min: { value: 1, message: 'Must be at least 1' },
              valueAsNumber: true,
            })}
          />
          {errors.requiredVolunteers && (
            <p className="text-red-400 text-xs mt-1.5">{errors.requiredVolunteers.message}</p>
          )}
        </div>

        {/* Status — only shown in edit mode */}
        {isEdit && (
          <div>
            <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              className="input-glass appearance-none"
              {...register('status', { required: 'Status is required' })}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s} className="bg-indigo-950 text-white">
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          placeholder="Describe the event, goals, and what volunteers will do…"
          className={`input-glass resize-none ${errors.description ? 'border-red-400/60' : ''}`}
          {...register('description', { required: 'Description is required' })}
        />
        {errors.description && (
          <p className="text-red-400 text-xs mt-1.5">{errors.description.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary flex items-center gap-2 flex-1 justify-center"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Saving…
            </>
          ) : (
            submitLabel
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="btn-secondary flex-1"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

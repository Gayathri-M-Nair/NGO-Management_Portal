import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

interface ProfileFields {
  mobile: string
  city: string
  skills: string
}

interface VolunteerProfileFormProps {
  onSaved?: () => void
}

/**
 * Shown to volunteers whose profile is incomplete (missing mobile/city/skills).
 * Calls AuthContext.updateProfile so changes go directly to users/{uid}.
 */
export default function VolunteerProfileForm({ onSaved }: VolunteerProfileFormProps) {
  const { userProfile, updateProfile } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFields>({
    defaultValues: {
      mobile: userProfile?.mobile ?? '',
      city:   userProfile?.city   ?? '',
      skills: userProfile?.skills ?? '',
    },
  })

  useEffect(() => {
    reset({
      mobile: userProfile?.mobile ?? '',
      city:   userProfile?.city   ?? '',
      skills: userProfile?.skills ?? '',
    })
  }, [userProfile, reset])

  async function onSubmit(data: ProfileFields) {
    setIsSubmitting(true)
    try {
      await updateProfile(data)
      toast.success('Profile updated!')
      onSaved?.()
    } catch {
      toast.error('Failed to save profile. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 mb-6 border border-amber-500/20 bg-amber-500/5"
    >
      {/* Banner */}
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm">Complete your profile</h3>
          <p className="text-white/50 text-xs mt-0.5">
            Add your mobile, city and skills so event organisers can reach you.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Mobile */}
          <div>
            <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="pf-mobile">
              Mobile Number
            </label>
            <input id="pf-mobile" type="tel" placeholder="+91 98765 43210"
              className={`input-glass ${errors.mobile ? 'border-red-400/60' : ''}`}
              {...register('mobile', {
                required: 'Mobile number is required',
                pattern: { value: /^[+]?[\d\s\-().]{7,15}$/, message: 'Enter a valid number' },
              })} />
            {errors.mobile && <p className="text-red-400 text-xs mt-1.5">{errors.mobile.message}</p>}
          </div>

          {/* City */}
          <div>
            <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="pf-city">
              City
            </label>
            <input id="pf-city" type="text" placeholder="Mumbai"
              className={`input-glass ${errors.city ? 'border-red-400/60' : ''}`}
              {...register('city', { required: 'City is required' })} />
            {errors.city && <p className="text-red-400 text-xs mt-1.5">{errors.city.message}</p>}
          </div>
        </div>

        {/* Skills */}
        <div>
          <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="pf-skills">
            Skills / Interests
          </label>
          <textarea id="pf-skills" rows={2} placeholder="e.g. Teaching, First Aid, Web Design…"
            className={`input-glass resize-none ${errors.skills ? 'border-red-400/60' : ''}`}
            {...register('skills', { required: 'Please add at least one skill' })} />
          {errors.skills && <p className="text-red-400 text-xs mt-1.5">{errors.skills.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto">
          {isSubmitting ? (
            <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"/>Saving…</>
          ) : 'Save Profile'}
        </button>
      </form>
    </motion.div>
  )
}

import { useState, type ComponentProps } from 'react'
import { PiEye, PiEyeSlash } from 'react-icons/pi'

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'> & { label: string }

export default function PasswordInput({ label, className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? PiEyeSlash : PiEye

  return (
    <div className="relative">
      <input {...props} type={visible ? 'text' : 'password'} className={className + ' pr-12'} />
      <button
        type="button"
        className="absolute inset-y-0 right-0 grid size-11 place-items-center rounded-control text-secondary hover:text-primary"
        aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
        onClick={() => setVisible(!visible)}
      >
        <Icon size={20} aria-hidden="true" />
      </button>
    </div>
  )
}

type LogoProps = {
  monochrome?: boolean
}

function Logo({ monochrome = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2 text-[22px] leading-none font-semibold tracking-tight text-primary">
      <svg
        aria-hidden="true"
        width="26"
        height="26"
        viewBox="0 0 32 32"
        className={monochrome ? 'text-current' : 'text-accent'}
      >
        <use href="/pulse.svg#pulse-mark" />
      </svg>
      Pulse
    </span>
  )
}

export default Logo

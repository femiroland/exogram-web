import { useWlHelper } from '@/composables/wl/useWlHelper'

export function useRecaptcha() {
  const { isWlHelperUrl } = useWlHelper()
  const isRecaptchaEnabled = (import.meta.env.VITE_RECAPTCHA_ENTERPRISE_ENABLED || '0') === '1'
  const enterpriseSiteKey = isWlHelperUrl()
    ? import.meta.env.VITE_WL_RECAPTCHA_ENTERPRISE_SITE_KEY || ''
    : import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY || ''

  const loadRecaptchaEnterprise = (): Promise<void> => {
    if (!isRecaptchaEnabled) return Promise.resolve()

    return new Promise((resolve, reject) => {
      const scriptId = 'recaptcha-script'

      if (window.grecaptcha?.enterprise) {
        resolve()
        return
      }

      if (document.getElementById(scriptId)) {
        const interval = setInterval(() => {
          if (window.grecaptcha?.enterprise) {
            clearInterval(interval)
            resolve()
          }
        }, 50)
        return
      }

      const script = document.createElement('script')
      script.id = scriptId
      script.src = `https://www.google.com/recaptcha/enterprise.js?render=${enterpriseSiteKey}`
      script.async = true
      script.onload = () => {
        const interval = setInterval(() => {
          if (window.grecaptcha?.enterprise) {
            clearInterval(interval)
            resolve()
          }
        }, 50)
      }
      script.onerror = reject

      document.head.appendChild(script)
    })
  }

  const getRecaptchaToken = async (action: string): Promise<string> => {
    if (!isRecaptchaEnabled) return ''

    try {
      await loadRecaptchaEnterprise()
      await Promise.race([
        new Promise<void>((resolve) => window.grecaptcha.enterprise.ready(() => resolve())),
        new Promise<void>((resolve) => setTimeout(resolve, 5000))
      ])
      return await window.grecaptcha.enterprise.execute(enterpriseSiteKey, { action })
    } catch (e) {
      console.error(`reCAPTCHA execute failed for action "${action}":`, e)
      return ''
    }
  }

  return { loadRecaptchaEnterprise, getRecaptchaToken }
}

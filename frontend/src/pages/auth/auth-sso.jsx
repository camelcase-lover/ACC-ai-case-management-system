import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BASE_URL, request } from '@/api/client.jsx'
import { useLanguage } from '@/context/LanguageContext'

export default function AuthSso({ onAuthenticated }) {
  const { lang } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = location.state?.returnTo || '/submit'
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const sw = lang === 'SW'

  const sendOtp = async (event) => {
    event.preventDefault()
    if (!/^\+254[17]\d{8}$/.test(phone)) {
      setError(sw ? 'Weka nambari halali kwa muundo wa +254.' : 'Enter a valid phone number in +254 format.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await request(`${BASE_URL}/v1/sendOtp`, {
        method: 'POST',
        body: JSON.stringify({ phone }),
      })
      setMessage(result.message || (sw ? 'Nambari ya siri imetumwa.' : 'Verification code sent.'))
      setWaiting(true)
    } catch (err) {
      setError(err.message || (sw ? 'Imeshindwa kutuma nambari ya siri.' : 'Could not send the verification code.'))
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async (event) => {
    event.preventDefault()
    if (!/^\d{6}$/.test(otp)) {
      setError(sw ? 'Weka nambari ya siri yenye tarakimu 6.' : 'Enter the six-digit verification code.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await request(`${BASE_URL}/v1/authenticate`, {
        method: 'POST',
        body: JSON.stringify({ phone, otp }),
      })
      if (!result.token) throw new Error(sw ? 'Jibu halikujumuisha tokeni.' : 'The server did not return an authentication token.')
      localStorage.setItem('acc_auth_token', result.token)
      localStorage.setItem('acc_auth_phone', phone)
      if (onAuthenticated) onAuthenticated()
      else navigate(returnTo, { replace: true })
    } catch (err) {
      setError(err.message || (sw ? 'Nambari ya siri si sahihi au muda wake umeisha.' : 'The code is invalid or expired.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-lg bg-surface p-lg md:p-2xl">
      <p className="font-label text-label-sm uppercase tracking-wide text-on-background/70">{sw ? 'UTHIBITISHO WA RAIA' : 'CITIZEN VERIFICATION'}</p>
      <h1 className="mt-sm font-headline text-headline-md text-on-background">{waiting ? (sw ? 'Thibitisha simu yako' : 'Verify your phone') : (sw ? 'Ingia ili kuendelea' : 'Sign in to continue')}</h1>
      <p className="mt-sm font-body text-body-md text-on-background/70">
        {waiting
          ? (sw ? `Tumeomba nambari ya tarakimu 6 kupitia WhatsApp kwa ${phone}.` : `We sent a six-digit code by WhatsApp to ${phone}.`)
          : (sw
            ? 'Ingia kwa nambari yako ya simu ili kuhusisha malalamiko uliyowasilisha na akaunti yako. Hii itakusaidia kufuatilia maendeleo ya malalamiko yako.'
            : 'Sign in with your phone number so your submitted complaints stay linked to you. This helps you track their progress.')}
      </p>
      {message && waiting && <p className="mt-md font-body text-body-sm text-on-background">{message}</p>}
      {error && <p role="alert" className="mt-md font-body text-body-sm text-on-background">{error}</p>}
      {!waiting ? (
        <form onSubmit={sendOtp} className="mt-xl flex flex-col gap-md">
          <label htmlFor="auth-phone" className="font-label text-label-md">{sw ? 'Nambari ya simu (+254)' : 'Phone number (+254)'}</label>
          <input id="auth-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+254712345678" value={phone} onChange={(event) => setPhone(event.target.value.replace(/[\s()-]/g, ''))} className="h-10 w-full rounded border border-border bg-surface px-md font-mono text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary" />
          <button type="submit" disabled={loading} className="h-10 w-fit rounded bg-primary px-lg font-label text-label-md text-on-primary disabled:opacity-60">{loading ? (sw ? 'Inatuma…' : 'Sending…') : (sw ? 'Tuma nambari' : 'Send code')}</button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="mt-xl flex flex-col gap-md">
          <label htmlFor="auth-otp" className="font-label text-label-md">{sw ? 'Nambari ya uthibitisho' : 'Verification code'}</label>
          <input id="auth-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} className="h-10 w-full rounded border border-border bg-surface px-md font-mono text-body-md tracking-widest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary" />
          <div className="flex flex-wrap items-center gap-md">
            <button type="submit" disabled={loading} className="h-10 w-fit rounded bg-primary px-lg font-label text-label-md text-on-primary disabled:opacity-60">{loading ? (sw ? 'Inathibitisha…' : 'Verifying…') : (sw ? 'Thibitisha na endelea' : 'Verify and continue')}</button>
            <button type="button" onClick={() => { setWaiting(false); setOtp(''); setMessage(''); setError('') }} className="h-10 px-sm font-body text-body-sm underline underline-offset-4">{sw ? 'Badilisha nambari' : 'Change number'}</button>
          </div>
        </form>
      )}
    </section>
  )
}

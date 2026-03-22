import { LockKeyhole, Mail, Package2 } from 'lucide-react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { auth } from '../lib/firebase'
import { useToast } from '../components/providers/ToastProvider'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, Input } from '../components/ui/Field'

export default function Login() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) return showToast({ kind: 'error', title: 'Preencha e-mail e senha.' })
    setLoading(true)
    try { await signInWithEmailAndPassword(auth, email.trim(), password); navigate('/') }
    catch { showToast({ kind: 'error', title: 'Falha no login', description: 'Verifique e-mail e senha e tente novamente.' }) }
    finally { setLoading(false) }
  }
  return <div className='min-h-screen bg-slate-50 dark:bg-slate-950'><div className='grid min-h-screen lg:grid-cols-2'><div className='hidden bg-blue-600 p-10 text-white lg:flex lg:flex-col lg:justify-between'><div className='flex items-center gap-3'><div className='flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15'><Package2 size={24} /></div><div><h1 className='text-2xl font-bold'>StockFlow</h1><p className='text-sm text-blue-100'>Operação de estoque com mais governança</p></div></div><div className='max-w-md'><h2 className='text-4xl font-bold leading-tight'>Tome decisões com dados, controle e rastreabilidade.</h2><p className='mt-4 text-blue-100'>Centralize produtos, estoque, alertas, fornecedores e margem em uma única operação.</p></div><div className='text-sm text-blue-100'>Maturidade operacional para seu inventário.</div></div><div className='flex items-center justify-center p-6'><Card className='w-full max-w-md'><div className='mb-8 text-center'><div className='mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'><Package2 size={24} /></div><h2 className='text-3xl font-bold'>Entrar</h2><p className='mt-2 text-sm text-slate-500 dark:text-slate-400'>Acesse sua central de estoque</p></div><form onSubmit={handleSubmit} className='space-y-5'><Field label='E-mail'><div className='relative'><Mail size={18} className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' /><Input type='email' value={email} onChange={(e) => setEmail(e.target.value)} className='pl-11' placeholder='voce@empresa.com' /></div></Field><Field label='Senha'><div className='relative'><LockKeyhole size={18} className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' /><Input type='password' value={password} onChange={(e) => setPassword(e.target.value)} className='pl-11' placeholder='Digite sua senha' /></div></Field><Button type='submit' className='w-full' disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</Button></form><p className='mt-6 text-center text-sm text-slate-500 dark:text-slate-400'>Ainda não tem conta? <Link to='/register' className='font-semibold text-blue-600 dark:text-blue-400'>Cadastre-se</Link></p></Card></div></div></div>
}

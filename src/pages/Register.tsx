import { LockKeyhole, Mail, Package2, UserPlus } from 'lucide-react'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { auth } from '../lib/firebase'
import { useToast } from '../components/providers/ToastProvider'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, Input } from '../components/ui/Field'

export default function Register() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email.trim() || !password.trim() || !confirmPassword.trim()) return showToast({ kind: 'error', title: 'Preencha todos os campos.' })
    if (password !== confirmPassword) return showToast({ kind: 'error', title: 'As senhas não coincidem.' })
    if (password.length < 6) return showToast({ kind: 'error', title: 'A senha deve ter pelo menos 6 caracteres.' })
    setLoading(true)
    try { await createUserWithEmailAndPassword(auth, email.trim(), password); navigate('/') }
    catch { showToast({ kind: 'error', title: 'Falha ao criar conta', description: 'Tente novamente com outro e-mail.' }) }
    finally { setLoading(false) }
  }
  return <div className='min-h-screen bg-slate-50 dark:bg-slate-950'><div className='grid min-h-screen lg:grid-cols-2'><div className='hidden bg-blue-600 p-10 text-white lg:flex lg:flex-col lg:justify-between'><div className='flex items-center gap-3'><div className='flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15'><Package2 size={24} /></div><div><h1 className='text-2xl font-bold'>StockFlow</h1><p className='text-sm text-blue-100'>Gestão inteligente de estoque</p></div></div><div className='max-w-md'><h2 className='text-4xl font-bold leading-tight'>Estruture sua operação com inventário, margem e rastreabilidade.</h2><p className='mt-4 text-blue-100'>Crie sua conta e comece a operar com mais previsibilidade.</p></div><div className='text-sm text-blue-100'>Onboarding simples, operação robusta.</div></div><div className='flex items-center justify-center p-6'><Card className='w-full max-w-md'><div className='mb-8 text-center'><div className='mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'><UserPlus size={24} /></div><h2 className='text-3xl font-bold'>Criar conta</h2><p className='mt-2 text-sm text-slate-500 dark:text-slate-400'>Inicie sua operação</p></div><form onSubmit={handleSubmit} className='space-y-5'><Field label='E-mail'><div className='relative'><Mail size={18} className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' /><Input type='email' value={email} onChange={(e) => setEmail(e.target.value)} className='pl-11' placeholder='voce@empresa.com' /></div></Field><Field label='Senha'><div className='relative'><LockKeyhole size={18} className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' /><Input type='password' value={password} onChange={(e) => setPassword(e.target.value)} className='pl-11' placeholder='Crie uma senha' /></div></Field><Field label='Confirmar senha'><div className='relative'><LockKeyhole size={18} className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' /><Input type='password' value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className='pl-11' placeholder='Repita sua senha' /></div></Field><Button type='submit' className='w-full' disabled={loading}>{loading ? 'Criando conta...' : 'Cadastrar'}</Button></form><p className='mt-6 text-center text-sm text-slate-500 dark:text-slate-400'>Já tem conta? <Link to='/login' className='font-semibold text-blue-600 dark:text-blue-400'>Entrar</Link></p></Card></div></div></div>
}

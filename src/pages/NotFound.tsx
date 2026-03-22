import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export default function NotFound() {
  return <div className='flex min-h-screen items-center justify-center p-6'><Card className='max-w-lg text-center'><h1 className='text-3xl font-bold text-slate-900 dark:text-slate-100'>Página não encontrada</h1><p className='mt-2 text-sm text-slate-500 dark:text-slate-400'>A rota solicitada não existe ou foi movida.</p><div className='mt-6'><Link to='/'><Button>Voltar ao dashboard</Button></Link></div></Card></div>
}

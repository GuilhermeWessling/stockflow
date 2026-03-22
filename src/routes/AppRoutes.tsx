import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import PageLoader from '../components/common/PageLoader'
import AppLayout from '../components/layout/AppLayout'

const Dashboard = lazy(() => import('../pages/Dashboard'))
const Products = lazy(() => import('../pages/products'))
const NewProduct = lazy(() => import('../pages/NewProduct'))
const EditProduct = lazy(() => import('../pages/EditProduct'))
const Stock = lazy(() => import('../pages/stock'))
const Movements = lazy(() => import('../pages/movements'))
const NewMovement = lazy(() => import('../pages/NewMovement'))
const Sales = lazy(() => import('../pages/sales'))
const Alerts = lazy(() => import('../pages/alerts'))
const Suppliers = lazy(() => import('../pages/suppliers'))
const Categories = lazy(() => import('../pages/categories'))
const Settings = lazy(() => import('../pages/settings'))
const Login = lazy(() => import('../pages/Login'))
const Register = lazy(() => import('../pages/Register'))
const NotFound = lazy(() => import('../pages/NotFound'))

export default function AppRoutes() {
  return <Suspense fallback={<PageLoader />}><Routes><Route path='/login' element={<Login />} /><Route path='/register' element={<Register />} /><Route element={<ProtectedRoute />}><Route element={<AppLayout />}><Route path='/' element={<Dashboard />} /><Route path='/products' element={<Products />} /><Route path='/products/new' element={<NewProduct />} /><Route path='/products/:id/edit' element={<EditProduct />} /><Route path='/stock' element={<Stock />} /><Route path='/movements' element={<Movements />} /><Route path='/movements/new' element={<NewMovement />} /><Route path='/sales' element={<Sales />} /><Route path='/alerts' element={<Alerts />} /><Route path='/suppliers' element={<Suppliers />} /><Route path='/categories' element={<Categories />} /><Route path='/settings' element={<Settings />} /></Route></Route><Route path='*' element={<NotFound />} /></Routes></Suspense>
}

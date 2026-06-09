import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import CreatePage from './pages/CreatePage'
import JoinPage from './pages/JoinPage'
import HomePage from './pages/HomePage'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

const router = createBrowserRouter([
    {
        path: '/',
        element: <HomePage />
    },
    {
        path: '/join',
        element: <JoinPage />
    },
    {
        path: '/create',
        element: <CreatePage />
    }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

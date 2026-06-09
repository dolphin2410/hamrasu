import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import CreatePage from './pages/CreatePage'
import JoinPage from './pages/JoinPage'
import HomePage from './pages/HomePage'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import MyPage from './pages/MyPage'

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
    },
    {
        path: '/mypage',
        element: <MyPage />
    }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

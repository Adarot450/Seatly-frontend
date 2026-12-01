import { RouterProvider } from 'react-router'
import { AuthProvider } from './context/AuthProvider.jsx'
import { router } from './router/index.jsx'

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App

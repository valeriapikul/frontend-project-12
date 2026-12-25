import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'
import './index.css'

export default async function init(socket) {
  const client = new QueryClient()
  return (
    <QueryClientProvider client={client}>
      <App socket={socket} />
    </QueryClientProvider>
  )
}

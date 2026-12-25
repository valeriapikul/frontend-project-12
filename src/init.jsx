import App from './App.jsx'
import './index.css'

export default async function init(socket) {
  return <App socket={socket} />
}

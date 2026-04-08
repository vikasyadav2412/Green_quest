import { BrowserRouter } from 'react-router-dom'
import EcoApp from './eco/EcoApp'
import { EcoProvider } from './eco/context/EcoContext'

function App() {
  return (
    <EcoProvider>
      <BrowserRouter>
        <EcoApp />
      </BrowserRouter>
    </EcoProvider>
  )
}

export default App

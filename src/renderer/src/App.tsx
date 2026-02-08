import MainLayout from './components/layout/MainLayout'
import HookEventListener from './components/HookEventListener'

function App(): React.ReactElement {
  return (
    <>
      <HookEventListener />
      <MainLayout />
    </>
  )
}

export default App

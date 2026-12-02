import DriverForm from './components/DriverForm'
import './App.css'

function App() {
  const saveDriver = async (driver) => {
    console.log('Driver saved:', driver)
  }

  return (
    <main className="app">
      <p className="eyebrow">FLEET MANAGEMENT</p>
      <h1>FleetTrack</h1>
      <p className="intro">Add a new driver to your fleet.</p>
      <DriverForm onSave={saveDriver} />
    </main>
  )
}

export default App

import { vehicleSummary } from '../domain/catalog.ts'
import { useStore } from '../domain/useStore.ts'
import { Icon } from './Icon.tsx'
import { VehiclePicker } from './VehiclePicker.tsx'

export function VehicleSection() {
  const { state } = useStore()
  const summary = vehicleSummary(state, state.ui.vehicle)
  return (
    <section className="section vehicle-band" id="vehiculo" aria-labelledby="vehiculo-title">
      <div className="wrap">
        <div className="vehicle-head">
          <span className="vehicle-icon"><Icon name="car" /></span>
          <div>
            <h2 id="vehiculo-title" className="section-title">Mi vehículo</h2>
            <p className="lede">Elige tu carro y ocultamos lo que no le queda.</p>
          </div>
        </div>
        <VehiclePicker />
        {summary ? <p className="summary" data-testid="vehicle-summary">{summary}</p> : null}
      </div>
    </section>
  )
}

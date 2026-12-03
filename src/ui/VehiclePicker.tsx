import { makesForType, modelsFor, variantsFor, variantLabel, yearsForModel } from '../domain/catalog.ts'
import { useStore } from '../domain/useStore.ts'
import type { VehicleSelection, VehicleTypeCode } from '../domain/types.ts'

/** FJ 316 only sells car parts: the type step is fixed behind the scenes (the Refakto contract still needs it). */
const STORE_VEHICLE_TYPE: VehicleTypeCode = 'CAR'

const cleared: VehicleSelection = {
  vehicleType: STORE_VEHICLE_TYPE,
  makeId: null,
  modelId: null,
  year: null,
  variantId: null,
}

export function VehiclePicker() {
  const { state, setVehicle } = useStore()
  const vehicle = state.ui.vehicle
  const makes = makesForType(state, STORE_VEHICLE_TYPE).slice().sort((a, b) => a.name.localeCompare(b.name, 'es'))
  const models = vehicle.makeId ? modelsFor(state, vehicle.makeId, STORE_VEHICLE_TYPE) : []
  const years = vehicle.modelId ? yearsForModel(state, vehicle.modelId) : []
  const variants = vehicle.modelId && vehicle.year ? variantsFor(state, vehicle.modelId, vehicle.year) : []

  return (
    <div className="vehicle-grid">
      <label className="field">
        <span>Marca</span>
        <select
          value={vehicle.makeId ?? ''}
          onChange={(event) => setVehicle({ ...cleared, makeId: Number(event.target.value) || null })}
        >
          <option value="">Elige la marca</option>
          {makes.map((make) => <option key={make.id} value={make.id}>{make.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Modelo</span>
        <select
          value={vehicle.modelId ?? ''}
          disabled={!vehicle.makeId}
          onChange={(event) => setVehicle({
            ...cleared,
            makeId: vehicle.makeId,
            modelId: Number(event.target.value) || null,
          })}
        >
          <option value="">Modelo</option>
          {models.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Año</span>
        <select
          value={vehicle.year ?? ''}
          disabled={!vehicle.modelId}
          onChange={(event) => setVehicle({ ...vehicle, vehicleType: STORE_VEHICLE_TYPE, year: Number(event.target.value) || null, variantId: null })}
        >
          <option value="">Año</option>
          {years.map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Versión</span>
        <select
          value={vehicle.variantId ?? ''}
          disabled={!vehicle.year}
          onChange={(event) => setVehicle({ ...vehicle, variantId: Number(event.target.value) || null })}
        >
          <option value="">Todas las versiones</option>
          {variants.map((variant) => (
            <option key={variant.id} value={variant.id}>{variantLabel(variant)}</option>
          ))}
        </select>
      </label>
      {vehicle.makeId ? (
        <button type="button" className="text-btn" onClick={() => setVehicle(cleared)}>
          Quitar vehículo
        </button>
      ) : null}
    </div>
  )
}

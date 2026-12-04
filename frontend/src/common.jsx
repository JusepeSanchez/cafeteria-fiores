export const money = value => `$${Number(value || 0).toLocaleString('es-CL')}`
export const statusName = { pendiente: 'Pendiente', en_preparacion: 'En preparación', listo: 'Listo', entregado: 'Entregado', cancelado: 'Cancelado' }
export const statusSteps = ['pendiente', 'en_preparacion', 'listo', 'entregado']
export function StatusBadge({ status }) { return <span className={`status-badge status-${status}`}><span/>{statusName[status] || status}</span> }

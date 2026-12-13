async function postJson(endpoint, body) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}`);
  }
  return payload;
}

export async function searchVehicleDossier(query) {
  const data = await postJson('/api/car-search', { query });
  return data.vehicle;
}

export async function askCarAssistant({ question, vehicleContext, history }) {
  return postJson('/api/car-assistant', { question, vehicleContext, history });
}

export async function compareVehiclesApi(vehicles) {
  const data = await postJson('/api/vehicle-compare', { vehicles });
  return data.comparison;
}
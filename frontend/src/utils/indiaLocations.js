import { State, City } from 'country-state-city';

export const INDIA_STATES = State.getStatesOfCountry('IN')
    .map((s) => ({ name: s.name, code: s.isoCode }))
    .sort((a, b) => a.name.localeCompare(b.name));

export const citiesOf = (stateName) => {
    const st = INDIA_STATES.find((s) => s.name === stateName);
    if (!st) return [];
    return [...new Set(City.getCitiesOfState('IN', st.code).map((c) => c.name))].sort((a, b) => a.localeCompare(b));
};
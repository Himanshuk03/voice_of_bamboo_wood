const { State, City } = require('country-state-city');

exports.isValidLocation = (stateName, cityName) => {
  const state = State.getStatesOfCountry('IN').find((s) => s.name === stateName);
  if (!state) return false;
  return City.getCitiesOfState('IN', state.isoCode).some((c) => c.name === cityName);
};